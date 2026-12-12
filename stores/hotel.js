/**
 * HOTEL PINIA STORE — Bouazize Travel Availability Engine
 *
 * KEY DESIGN: Full dataset loaded into allHotels in background after initial 50.
 * All filters operate on allHotels (not just the loaded chunk).
 * The UI renders filteredHotels.slice(0, displayedCount).
 */

import { defineStore } from 'pinia';
import {
  createDefaultFilters,
  applyHotelFilters,
  computeHotelFilterCounts,
  computePriceBounds,
  computeAvailableLocations,
} from '~/utils/hotelFilterEngine';
import {
  searchDestinations,
  searchHotelsAutocomplete,
  searchHotelAvailability,
  warmupDestination,
  getHotelSearchPage,
  getAllHotelSearchResults,
  evaluateHotelRoom,
  createHotelBooking,
  getMyHotelOrders,
  getHotelOrder,
  trackHotelOrder,
  cancelHotelOrder,
} from '~/services/hotel';

let searchSeq = 0; // monotonically increasing id: only the latest search may write to the store

export const useHotelStore = defineStore('hotel', {
  state: () => ({
    searchForm: {
      destination_code: '',
      destination_name: '',
      hotel_id: null,
      hotel_name: null,
      check_in: '',
      check_out: '',
      room_type: 'dbl',
      rooms: 1,
      adults: 2,
      children: 0,
      children_ages: [],
      rooms_config: [
        { adults: 2, children: 0, children_ages: [], type: 'dbl', berceau: false },
      ],
      nationality: 'DZ',
      avail_only: true,
      include_on_request: false,
    },
    destinationSuggestions: [],
    loadingDestinations: false,
    searchResults: {
      session_id: null,
      hotels: [],
      total: 0,
      page: 1,
      per_page: 50,
      displayed: 0,
      has_more: false,
      criteria: null,
    },
    // Full dataset loaded in background for cross-chunk filtering
    allHotels: [],
    allHotelsLoaded: false,
    loadingAllHotels: false,
    // Numbered 20-hotel pagination
    currentPage: 1,
    pageSize: 20,
    displayedCount: 20,
    DISPLAY_PAGE_SIZE: 20,
    lastSearchKey: null,
    loadingSearch: false,
    loadingMore: false,
    searchError: null,
    filters: createDefaultFilters(),
    sortBy: 'price_asc',
    selectedHotel: null,
    selectedRoom: null,
    evaluationResult: null,
    loadingEvaluation: false,
    bookingConfirmation: null,
    loadingBooking: false,
    bookingError: null,
    myOrders: [],
    currentOrder: null,
    loadingOrders: false,
    ordersError: null,
  }),

  getters: {
    /**
     * Filters + sorts ALL hotels (allHotels if loaded, else initial chunk).
     * This is the master filtered list — used to count results and slice for display.
     */
    masterHotelsList: (state) => (
      state.allHotels.length > 0 ? state.allHotels : state.searchResults.hotels
    ),

    filteredHotels() {
      return applyHotelFilters(this.masterHotelsList, this.filters, this.sortBy);
    },

    filterCounts() {
      return computeHotelFilterCounts(this.masterHotelsList);
    },

    priceBounds() {
      return computePriceBounds(this.masterHotelsList);
    },

    availableLocations() {
      return computeAvailableLocations(this.masterHotelsList);
    },

    totalPages() {
      const size = this.pageSize || 20;
      const count = (this.filteredHotels && this.filteredHotels.length) || 0;
      return Math.max(1, Math.ceil(count / size));
    },

    paginatedHotels() {
      const size = this.pageSize || 20;
      const safePage = Math.max(1, Math.min(this.currentPage || 1, this.totalPages));
      const start = (safePage - 1) * size;
      return (this.filteredHotels || []).slice(start, start + size);
    },

    hasSearchResults: (state) => (state.searchResults.total > 0 || (Array.isArray(state.searchResults.hotels) && state.searchResults.hotels.length > 0)),
    nights: (state) => {
      if (!state.searchForm.check_in || !state.searchForm.check_out) return 0;
      const diff = new Date(state.searchForm.check_out) - new Date(state.searchForm.check_in);
      return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
    },
  },

  actions: {
    async fetchDestinations(query) {
      if (query.length < 2) { this.destinationSuggestions = []; return; }
      this.loadingDestinations = true;
      try {
        const data = await searchHotelsAutocomplete(query);
        this.destinationSuggestions = data?.data ?? [];
      } catch {
        try {
          const fallback = await searchDestinations(query);
          this.destinationSuggestions = (fallback?.data ?? []).map(d => ({
            ...d, type: 'city', label: d.name + ', ' + d.country_name, code: d.ns_code,
          }));
        } catch { this.destinationSuggestions = []; }
      } finally { this.loadingDestinations = false; }
    },

    selectDestination(destination) {
      const code = destination.code || destination.ns_code || destination.city_code || '';
      const name = destination.type === 'hotel'
        ? destination.name + ' — ' + destination.city_name
        : destination.name;
      this.searchForm.destination_code = code;
      this.searchForm.destination_name = name;
      this.searchForm.hotel_id = destination.hotel_id || null;
      this.searchForm.hotel_name = destination.type === 'hotel' ? destination.name : null;
      if (destination.type === 'hotel' && destination.name) {
        this.filters.searchName = destination.name;
      } else {
        this.filters.searchName = '';
      }
      this.destinationSuggestions = [];

      // Fire-and-forget warmup: pre-heat availability cache for this destination
      // so that by the time the user clicks Search, the bedbanks are already warm.
      if (code && destination.type !== 'hotel') {
        warmupDestination(
          code,
          this.searchForm.check_in || null,
          this.searchForm.check_out || null,
          this.searchForm.adults || 2
        );
      }
    },

    clearSearchResults() {
      this.searchResults = { session_id: null, hotels: [], total: 0, criteria: null, page: 1, per_page: 20, displayed: 0, has_more: false };
      this.allHotels = [];
      this.allHotelsLoaded = false;
      this.currentPage = 1;
      this.displayedCount = 20;
      this.lastSearchKey = null;
      this.searchError = null;
      this.loadingSearch = false;
      this.loadingAllHotels = false;
      this.resetFilters();
    },

    setPage(page) {
      const total = this.totalPages;
      this.currentPage = Math.max(1, Math.min(page, total));
    },

    resetFilters() {
      this.filters = createDefaultFilters();
      this.sortBy = 'price_asc';
      this.currentPage = 1;
      this.displayedCount = 20;
    },

    async searchAvailability() {
      const mySeq = ++searchSeq;
      this.loadingSearch = true;
      this.searchError = null;
      this.allHotels = [];
      this.allHotelsLoaded = false;
      this.loadingAllHotels = false;
      this.currentPage = 1;
      this.displayedCount = 20;
      this.searchResults = { session_id: null, hotels: [], total: 0, page: 1, per_page: 20, displayed: 0, has_more: false, criteria: null };

      const currentKey = [
        this.searchForm.destination_code || '',
        this.searchForm.hotel_id || '',
        this.searchForm.check_in || '',
        this.searchForm.check_out || '',
        this.searchForm.adults || 2,
        this.searchForm.children || 0,
        this.searchForm.rooms || 1,
        this.searchForm.room_type || 'dbl',
        (this.searchForm.children_ages || []).join(','),
        JSON.stringify(this.searchForm.rooms_config || []),
        this.searchForm.avail_only === false ? '0' : '1',
      ].join('|');

      try {
        const data = await searchHotelAvailability(this.searchForm);
        if (mySeq !== searchSeq) return; // a newer search superseded this one
        if (
          !data ||
          typeof data !== 'object' ||
          Array.isArray(data) ||
          data.status === 'error' ||
          data.success === false ||
          (data.success !== true && !data.data)
        ) {
          const rawMsg = typeof data === 'object' ? data?.message : null;
          this.searchError = rawMsg || 'Le serveur met plus de temps que prévu à répondre. Veuillez relancer la recherche.';
          this.lastSearchKey = null;
          return;
        }
        const res = data?.data ?? {};
        const normalizedInitial = Array.isArray(res.hotels)
          ? res.hotels.map((h) => this._normalizeHotelLowestPrice(h))
          : [];
        this.searchResults = {
          session_id: res.session_id ?? null,
          hotels: normalizedInitial,
          total: res.total ?? normalizedInitial.length,
          page: res.page ?? 1,
          per_page: res.per_page ?? 50,
          displayed: res.displayed ?? normalizedInitial.length,
          has_more: res.has_more ?? false,
          criteria: res.criteria ?? null,
        };
        this.lastSearchKey = currentKey;

        // Instantly populate allHotels with the full dataset from res.all_hotels
        if (Array.isArray(res.all_hotels) && res.all_hotels.length > 0) {
          this.allHotels = res.all_hotels.map((h) => this._normalizeHotelLowestPrice(h));
          this.allHotelsLoaded = true;
        } else if (res.session_id && res.has_more) {
          this._backgroundLoadAllHotels(res.session_id, normalizedInitial);
        } else {
          // All results already in first chunk
          this.allHotels = [...normalizedInitial];
          this.allHotelsLoaded = true;
        }
      } catch (err) {
        if (mySeq !== searchSeq) return;
        this.searchError = err?.response?.data?.message ?? 'Une erreur est survenue lors de la recherche. Veuillez réessayer.';
        this.lastSearchKey = null;
      } finally {
        if (mySeq === searchSeq) this.loadingSearch = false;
      }
    },

    /**
     * Background-loads the ENTIRE result set from the backend cache.
     * Called immediately after the initial 50-hotel chunk is displayed.
     * Once loaded, filteredHotels operates over the full dataset.
     */
    async _backgroundLoadAllHotels(sessionId, initialChunk = [], attempt = 1) {
      if (this.loadingAllHotels && attempt === 1) return;
      this.loadingAllHotels = true;
      try {
        const data = await getAllHotelSearchResults(sessionId);
        const res = data?.data ?? {};
        if (Array.isArray(res.hotels) && res.hotels.length > 0) {
          this.allHotels = res.hotels.map((h) => this._normalizeHotelLowestPrice(h));
          this.allHotelsLoaded = true;
          this.loadingAllHotels = false;
        } else if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 1200));
          return this._backgroundLoadAllHotels(sessionId, initialChunk, attempt + 1);
        } else {
          this.allHotels = [...initialChunk];
          this.allHotelsLoaded = true;
          this.loadingAllHotels = false;
        }
      } catch (err) {
        if (attempt < 2) {
          console.info('[HotelStore] Retrying full-load after transient error:', err?.message);
          await new Promise((r) => setTimeout(r, 1200));
          return this._backgroundLoadAllHotels(sessionId, initialChunk, attempt + 1);
        }
        console.warn('[HotelStore] Full-load fallback to initial chunk:', err?.message);
        this.allHotels = [...initialChunk];
        this.allHotelsLoaded = true;
        this.loadingAllHotels = false;
      }
    },

    /**
     * Show the next batch of filtered hotels.
     * If allHotels is loaded: purely client-side (no network call).
     * If not yet loaded: falls back to server-side chunk pagination.
     */
    async loadMoreHotels() {
      if (this.loadingMore) return;

      // Fast path: full dataset loaded — just bump display cursor
      if (this.allHotelsLoaded && this.allHotels.length > 0) {
        this.displayedCount += this.DISPLAY_PAGE_SIZE;
        return;
      }

      // No more pages available
      if (!this.searchResults.has_more || !this.searchResults.session_id) {
        this.displayedCount += this.DISPLAY_PAGE_SIZE;
        return;
      }

      // Slow path: fetch next backend chunk
      this.loadingMore = true;
      const nextPage = (this.searchResults.page || 1) + 1;
      try {
        const data = await getHotelSearchPage(this.searchResults.session_id, nextPage, this.searchResults.per_page || 50);
        const res = data?.data ?? {};
        if (Array.isArray(res.hotels) && res.hotels.length > 0) {
          this.searchResults.hotels = [...this.searchResults.hotels, ...res.hotels];
          this.searchResults.page = res.page ?? nextPage;
          this.searchResults.displayed = this.searchResults.hotels.length;
          this.searchResults.has_more = res.has_more ?? false;
          this.displayedCount += this.DISPLAY_PAGE_SIZE;
        } else {
          this.searchResults.has_more = false;
        }
      } catch (err) {
        console.error('[HotelStore] Failed to load more hotels:', err);
      } finally {
        this.loadingMore = false;
      }
    },

    async searchHotels() { return await this.searchAvailability(); },

    async evaluateRoom(hotel, room) {
      this.selectedHotel = hotel;
      this.selectedRoom = room;
      this.evaluationResult = null;
      this.loadingEvaluation = true;
      const agreementCode = room?.agreement_id || room?.room_code || hotel?.room_code;
      const cIn = this.searchForm.check_in || hotel?.check_in;
      const cOut = this.searchForm.check_out || hotel?.check_out;
      const ad = this.searchForm.adults || 2;
      const rm = this.searchForm.rooms || 1;
      const pr = room?.raw_price || room?.final_price_dzd || 0;
      const rType = room?.room_type_code || this.searchForm.room_type || 'dbl';
      const nat = this.searchForm.nationality || 'DZ';
      const roomsConfig = (Array.isArray(room?.rooms_breakdown) && room.rooms_breakdown.length)
        ? room.rooms_breakdown
        : (this.searchForm.rooms_config || []);
      try {
        const data = await evaluateHotelRoom(
          room?.session_id || this.searchResults.session_id || hotel.session_id || '',
          hotel.hotel_code,
          agreementCode,
          {
            check_in: cIn, check_out: cOut, adults: ad, rooms: rm, price: pr,
            room_type: rType, nationality: nat, query_required: room?.query_required || rm,
            children: this.searchForm.children || 0,
            children_ages: this.searchForm.children_ages || [],
            rooms_config: roomsConfig,
          }
        );
        this.evaluationResult = data?.data ?? null;
        if (this.evaluationResult?.search_number) {
          if (this.selectedRoom) this.selectedRoom.search_number = this.evaluationResult.search_number;
          if (this.selectedHotel) this.selectedHotel.search_number = this.evaluationResult.search_number;
        }
        return this.evaluationResult;
      } catch (err) {
        console.warn('[HotelStore] Evaluation call failed:', err);
        this.evaluationResult = {
          status: 'not_available',
          is_available: false,
          message: err?.response?.data?.message || "Cette offre n'est plus disponible auprès du fournisseur ou la combinaison de voyageurs n'est pas autorisée.",
          price: room?.final_price_dzd || hotel?.lowest_price_dzd || 0,
          cancellation_deadline: room?.deadline,
        };
        return this.evaluationResult;
      } finally { this.loadingEvaluation = false; }
    },

    async bookRoom(paxList, extraData = {}) {
      if (!this.selectedHotel || !this.selectedRoom) return null;
      this.loadingBooking = true;
      this.bookingError = null;
      this.bookingConfirmation = null;
      // Prefer agreement_id and search_number returned by live evaluation
      const roomCode = this.evaluationResult?.agreement_id || this.selectedRoom.agreement_id || this.selectedRoom.room_code || this.selectedHotel.room_code;
      const roomBasisCode = this.selectedRoom.room_basis || this.selectedRoom.room_basis_code || this.evaluationResult?.room_basis_code || this.selectedHotel.room_basis_code;
      const roomBasisName = this.selectedRoom.room_basis_name || this.evaluationResult?.room_basis_name || this.selectedHotel.room_basis_name || this.selectedRoom.room_type;
      const mealBasisCode = this.selectedRoom.meal_basis || this.selectedRoom.meal_basis_code || this.evaluationResult?.meal_basis_code || this.selectedHotel.meal_basis_code;
      const evaluatedSessionId = this.evaluationResult?.search_number
        || this.selectedRoom?.search_number
        || this.selectedRoom?.session_id
        || this.searchResults?.session_id
        || this.selectedHotel?.session_id;
      const roomsConfig = (Array.isArray(this.evaluationResult?.rooms_breakdown) && this.evaluationResult.rooms_breakdown.length)
        ? this.evaluationResult.rooms_breakdown
        : ((Array.isArray(this.selectedRoom?.rooms_breakdown) && this.selectedRoom.rooms_breakdown.length)
          ? this.selectedRoom.rooms_breakdown
          : (this.searchForm.rooms_config || []));
      const payload = {
        session_id: evaluatedSessionId,
        hotel_code: this.selectedHotel.hotel_code,
        hotel_name: this.selectedHotel.hotel_name,
        hotel_category: this.selectedHotel.hotel_category || this.selectedHotel.stars,
        hotel_city: this.selectedHotel.hotel_city || this.selectedHotel.city,
        room_code: roomCode,
        room_basis_code: roomBasisCode,
        room_basis_name: roomBasisName,
        meal_basis_code: mealBasisCode,
        meal_basis_name: this.selectedRoom.meal_basis_name || this.evaluationResult?.meal_basis_name,
        check_in: this.searchForm.check_in || extraData.check_in,
        check_out: this.searchForm.check_out || extraData.check_out,
        destination_code: this.searchForm.destination_code || this.selectedHotel.destination_code || this.selectedHotel.city || this.selectedHotel.hotel_city || 'DZ',
        destination_name: this.searchForm.destination_name || this.selectedHotel.destination_name || this.selectedHotel.hotel_city || 'Alger',
        rooms: Number(this.searchForm.rooms || extraData.rooms || 1),
        adults: this.searchForm.adults,
        children: this.searchForm.children,
        children_ages: this.searchForm.children_ages,
        rooms_config: roomsConfig,
        nationality: this.searchForm.nationality || 'DZ',
        room_type: this.evaluationResult?.room_type_code || this.selectedRoom?.room_type_code || this.searchForm.room_type || 'dbl',
        // net_price = NET price in original currency (EUR/USD/DZD)
        // Priority: evaluate result raw_price > agreement raw_price > fallback
        // NEVER divide final_price_dzd by exchange_rate (exchange_rate = DZD multiplier, not divisor)
        net_price: Number(
          this.evaluationResult?.raw_price ||
          this.selectedRoom.raw_price ||
          0
        ),
        net_currency: this.selectedRoom.currency || this.evaluationResult?.currency || 'DZD',
        exchange_rate: Number(this.selectedRoom.exchange_rate || 1),
        markup_percent: Number(this.selectedRoom.markup_percent || 10),
        cancellation_deadline: this.selectedRoom?.deadline || this.evaluationResult?.cancellation_deadline || null,
        cancellation_policy: this.selectedRoom?.is_fully_refundable === true ? 'refundable' : 'non_refundable',
        pax: paxList,
        ...extraData,
      };
      try {
        const data = await createHotelBooking(payload);
        this.bookingConfirmation = data?.data ?? null;
        return this.bookingConfirmation;
      } catch (err) {
        this.bookingError = err?.response?.data?.message ?? 'فشل إتمام الحجز';
        return null;
      } finally { this.loadingBooking = false; }
    },

    async fetchMyOrders(perPage = 10) {
      this.loadingOrders = true;
      this.ordersError = null;
      try {
        const data = await getMyHotelOrders(perPage);
        this.myOrders = data?.data?.data ?? [];
      } catch { this.ordersError = 'تعذّر تحميل طلباتك'; }
      finally { this.loadingOrders = false; }
    },

    async fetchOrder(id) {
      try {
        const data = await getHotelOrder(id);
        this.currentOrder = data?.data ?? null;
      } catch { this.currentOrder = null; }
    },

    async trackOrder(id) {
      try { const data = await trackHotelOrder(id); return data?.data ?? null; }
      catch { return null; }
    },

    async cancelOrder(id) {
      try {
        const data = await cancelHotelOrder(id);
        const idx = this.myOrders.findIndex((o) => o.id === id);
        if (idx !== -1) this.myOrders[idx].status = 'cancelled';
        return data?.data ?? null;
      } catch { return null; }
    },

    /**
     * Normalize each hotel entry so lowest_price_dzd / final_price_dzd / room_code
     * ALWAYS reflect the true cheapest agreement in its agreements[] list.
     */
    _normalizeHotelLowestPrice(h) {
      if (!h || !Array.isArray(h.agreements) || h.agreements.length === 0) return h;
      const sorted = [...h.agreements].sort((a, b) => {
        const pA = Number(a?.final_price_dzd || a?.raw_price || 0);
        const pB = Number(b?.final_price_dzd || b?.raw_price || 0);
        if (pA !== pB) return pA - pB;
        const immA = (a?.is_available !== false && !a?.is_on_request) ? 1 : 0;
        const immB = (b?.is_available !== false && !b?.is_on_request) ? 1 : 0;
        return immB - immA;
      });
      const cheapest = sorted[0];
      const agPrice = Number(cheapest?.final_price_dzd || cheapest?.raw_price || 0);
      const curPrice = Number(h.lowest_price_dzd ?? h.final_price_dzd ?? 0);
      if (agPrice > 0 && (curPrice <= 0 || agPrice < curPrice)) {
        return {
          ...h,
          lowest_price_dzd: agPrice,
          final_price_dzd: agPrice,
          net_price_dzd: cheapest.net_price_dzd ?? h.net_price_dzd,
          room_code: cheapest.agreement_id || h.room_code,
          room_type: cheapest.room_type || h.room_type,
          room_basis_code: cheapest.room_basis_code || cheapest.room_basis || h.room_basis_code,
          room_basis_name: cheapest.room_basis_name || h.room_basis_name,
          meal_basis_code: cheapest.meal_basis_code || cheapest.meal_basis || h.meal_basis_code,
          meal_basis_name: cheapest.meal_basis_name || h.meal_basis_name,
          original_price_dzd: cheapest.original_price_dzd ?? h.original_price_dzd,
          discount_percent: cheapest.discount_percent ?? h.discount_percent,
          agreements: sorted,
        };
      }
      return h;
    },

    /**
     * Synchronize live hotel details (cheapest verified rate, room offer, coordinates, distance, classification)
     * back into allHotels & searchResults so returning to the results list reflects fresh live pricing and exact order.
     */
    syncHotelLivePrice(hotelCode, details) {
      if (!hotelCode || !details) return;
      const targetId = String(hotelCode);
      const patch = {};

      const sortedAgreements = Array.isArray(details.agreements) && details.agreements.length > 0
        ? [...details.agreements].sort((a, b) => {
            const pA = Number(a?.final_price_dzd || a?.raw_price || 0);
            const pB = Number(b?.final_price_dzd || b?.raw_price || 0);
            if (pA !== pB) return pA - pB;
            const immA = (a?.is_available !== false && !a?.is_on_request) ? 1 : 0;
            const immB = (b?.is_available !== false && !b?.is_on_request) ? 1 : 0;
            if (immB !== immA) return immB - immA;
            return (b?.is_fully_refundable ? 1 : 0) - (a?.is_fully_refundable ? 1 : 0);
          })
        : [];
      const cheapest = sortedAgreements[0] || null;
      const cheapestPrice = Number(cheapest?.final_price_dzd || cheapest?.raw_price || 0);
      const detailPrice = Number(details.lowest_price_dzd || 0);
      const liveLowest = cheapestPrice > 0 ? cheapestPrice : detailPrice;

      if (liveLowest > 0) {
        patch.lowest_price_dzd = liveLowest;
        patch.final_price_dzd = liveLowest;
      }
      const liveNet = cheapest?.net_price_dzd ?? details.net_price_dzd;
      if (liveNet != null && Number(liveNet) > 0) {
        patch.net_price_dzd = Number(liveNet);
      }
      if (cheapest) {
        if (cheapest.agreement_id) patch.room_code = cheapest.agreement_id;
        if (cheapest.room_type) patch.room_type = cheapest.room_type;
        if (cheapest.room_basis_code || cheapest.room_basis) {
          patch.room_basis_code = cheapest.room_basis_code || cheapest.room_basis;
        }
        if (cheapest.room_basis_name) patch.room_basis_name = cheapest.room_basis_name;
        if (cheapest.meal_basis_code || cheapest.meal_basis) {
          patch.meal_basis_code = cheapest.meal_basis_code || cheapest.meal_basis;
        }
        if (cheapest.meal_basis_name) patch.meal_basis_name = cheapest.meal_basis_name;
        if (cheapest.breakfast_type) patch.breakfast_type = cheapest.breakfast_type;
        patch.original_price_dzd = cheapest.original_price_dzd ?? null;
        patch.discount_percent = Number(cheapest.discount_percent || 0);
        patch.is_available = cheapest.is_available !== false;
        patch.is_on_request = Boolean(cheapest.is_on_request);
        patch.availability_type = patch.is_on_request ? 'on_request' : 'immediate';
        patch.availability_label = patch.is_on_request ? 'Sur demande' : 'Confirmation immédiate';
        patch.agreements = sortedAgreements;
      }
      if (typeof details.has_special_offer === 'boolean') patch.has_special_offer = details.has_special_offer;
      if (details.special_offers_count != null) patch.special_offers_count = Number(details.special_offers_count);
      if (details.max_discount_percent != null) patch.max_discount_percent = Number(details.max_discount_percent);
      if (typeof details.has_immediate === 'boolean') patch.has_immediate = details.has_immediate;
      if (typeof details.has_on_request === 'boolean') patch.has_on_request = details.has_on_request;
      if (sortedAgreements.length > 0) {
        const hasRef = sortedAgreements.some((a) => Boolean(a?.is_fully_refundable));
        patch.has_refundable_offer = hasRef;
        patch.is_fully_refundable = hasRef;
      }
      if (details.stars !== undefined && details.stars !== null) {
        patch.stars = Number(details.stars);
        patch.hotel_category = Number(details.stars);
      }
      if (details.classification) patch.classification = details.classification;
      if (details.classification_label) patch.classification_label = details.classification_label;
      if (details.location_code) patch.location_code = details.location_code;
      if (details.location_name) patch.location_name = details.location_name;
      if (details.zone) patch.zone = details.zone;
      if (details.zone_name) patch.zone_name = details.zone_name;
      if (details.distance_to_center_km !== undefined && details.distance_to_center_km !== null) {
        patch.distance_to_center_km = Number(details.distance_to_center_km);
      }
      if (details.distance_label) patch.distance_label = details.distance_label;
      if (details.latitude != null) patch.latitude = Number(details.latitude);
      if (details.longitude != null) patch.longitude = Number(details.longitude);
      if (Object.keys(patch).length === 0) return;

      const patchList = (arr) => {
        if (!Array.isArray(arr) || arr.length === 0) return arr;
        const idx = arr.findIndex((h) => String(h.hotel_code || h.hotel_id) === targetId);
        if (idx === -1) return arr;
        const next = [...arr];
        next[idx] = { ...next[idx], ...patch };
        return next;
      };
      this.allHotels = patchList(this.allHotels);
      this.searchResults.hotels = patchList(this.searchResults.hotels);
    },

    resetSearch() {
      this.loadingSearch = false;
      this.searchResults = { session_id: null, hotels: [], total: 0, criteria: null, page: 1, per_page: 50, displayed: 0, has_more: false };
      this.allHotels = [];
      this.allHotelsLoaded = false;
      this.loadingAllHotels = false;
      this.displayedCount = 50;
      this.selectedHotel = null;
      this.selectedRoom = null;
      this.evaluationResult = null;
      this.searchError = null;
    },

  },
  persist: {
    paths: ['searchForm', 'searchResults', 'selectedHotel', 'selectedRoom', 'evaluationResult'],
  },
});
