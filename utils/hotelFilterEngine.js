// Shared hotel filtering, sorting, facet counting, and URL synchronization engine (T3 & T4)

export const RO_CODES = ['RO', 'S', 'DYU'];
export const BB_CODES = ['RB', 'BB', 'BKCO', 'AMB', 'ALG', 'BKVP', 'PB', 'SON'];
export const HB_CODES = ['RD', 'RL', 'D', 'HB', 'GC', 'HBD', 'HBLD', 'HBLDS', 'HBLSM', 'HBH', 'HBS', 'HBPR', 'HBP', 'HBB', 'HBSP', 'HC', 'HV', 'HFF', 'GGG', 'BEN', 'BBG', 'LLL', 'TTTT', 'ABC', 'MZS', 'LD', 'LDSD', 'IFT', 'SAH', 'STD', 'DXD', 'DNN', 'LNC', 'SLC', 'DLL'];
export const FB_CODES = ['FB', 'RRR', 'FBB', 'FBH', 'FBS', 'FBPR', 'FBP', 'NDR', 'DD'];
export const AI_CODES = ['AI', 'ALL', 'SAI', 'AIS', 'UAI', 'UAIS', 'AIPL', 'GAI', 'UAL', 'PLLL', 'SAIV', 'DALL', 'GA', 'PA', 'CG', 'XL', 'GB', 'IP'];

export const KAABA_REGEX = /(kaaba|kabaa|kaba|الكعبة)/i;
export const HARAM_REGEX = /(haram|al[\s-]?haram|el[\s-]?haram|الحرم)/i;

export function createDefaultFilters() {
  return {
    minPrice: null,
    maxPrice: null,
    minStars: null,
    selectedStars: [],
    mealBasis: '',
    searchName: '',
    locationCode: '',
    maxDistanceKm: null,       // Maximum distance from city center / Haram in km
    cancellationPolicy: 'all', // 'all' | 'refundable' | 'non_refundable'
    refundableOnly: false,
    viewType: '',              // '' | 'kaaba_haram' | 'kaaba' | 'haram'
    availabilityType: 'all',   // 'all' | 'immediate' | 'on_request'
    specialOffersOnly: false,  // agreement@special="true" / real supplier discount / promo remark
    promoOnly: false,          // hotel@promo="true" (MyGo "Meilleurs hôtels")
  };
}

export function hotelDistanceKm(h) {
  if (!h) return null;
  const raw = h.distance_to_center_km;
  if (raw === null || raw === undefined || raw === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

export function hotelHasSpecialOffer(h) {
  if (!h) return false;
  if (h.has_special_offer === true || h.is_special_offer === true || h.special === true) return true;
  if (Number(h.max_discount_percent || h.discount_percent || 0) > 0) return true;
  if (Array.isArray(h.promo_remarks) && h.promo_remarks.length > 0) return true;
  if (Array.isArray(h.agreements) && h.agreements.some((a) => Boolean(a?.is_special_offer || a?.special || Number(a?.discount_percent || 0) > 0))) {
    return true;
  }
  return false;
}

export function hotelIsPromo(h) {
  if (!h) return false;
  return Boolean(h.is_promo === true || h.promo === true);
}

export function hotelMaxDiscount(h) {
  if (!h) return 0;
  let best = Number(h.max_discount_percent || h.discount_percent || 0);
  if (Array.isArray(h.agreements)) {
    for (const a of h.agreements) {
      const d = Number(a?.discount_percent || 0);
      if (d > best) best = d;
    }
  }
  return best;
}

export function hotelPrice(h) {
  if (!h) return 0;
  let best = Number(h?.lowest_price_dzd ?? h?.final_price_dzd ?? 0);
  if (!Number.isFinite(best) || best < 0) best = 0;
  if (Array.isArray(h.agreements) && h.agreements.length > 0) {
    for (const a of h.agreements) {
      const p = Number(a?.final_price_dzd ?? a?.raw_price ?? 0);
      if (Number.isFinite(p) && p > 0 && (best <= 0 || p < best)) {
        best = p;
      }
    }
  }
  return best;
}

export function hotelStars(h) {
  return Number(h?.stars || parseInt(h?.hotel_category, 10) || 0);
}

export function matchesMealItem(item, target) {
  if (!item || !target) return false;
  const t = String(target).toUpperCase();
  const rb = (item.room_basis_code || item.room_basis || '').toUpperCase();
  const mb = (item.meal_basis_code || item.meal_basis || '').toUpperCase();
  const mn = (item.meal_basis_name || '').toLowerCase();
  const rbn = (item.room_basis_name || '').toLowerCase();
  const rt = (item.room_type || item.title || '').toLowerCase();

  if (t === 'RO') {
    if (RO_CODES.includes(rb)) return true;
    if (!rb && (mb === 'X' || mn.includes('seule') || mn.includes('sans petit') || rt.includes('room only') || rt.includes('logement seul'))) return true;
    return rbn.includes('chambre seule') || mn.includes('chambre seule') || rt.includes('room only');
  }
  if (t === 'RB') {
    if (BB_CODES.includes(rb)) return true;
    if (rb && (HB_CODES.includes(rb) || FB_CODES.includes(rb) || AI_CODES.includes(rb) || RO_CODES.includes(rb))) return false;
    if (!rb && ['H', 'C', 'B', 'A', 'E', 'J', 'R', 'I', 'O', 'S', 'T', 'V', 'F', 'Q', 'L', 'G', 'P', 'W', 'Z'].includes(mb)) return true;
    return rbn.includes('petit-déjeuner') || rbn.includes('petit dejeuner') || rbn.includes('breakfast') || rt.includes('breakfast');
  }
  if (t === 'RD') {
    if (HB_CODES.includes(rb)) return true;
    return rbn.includes('demi-pension') || rbn.includes('demi pension') || rbn.includes('half board') || mn.includes('demi-pension') || mn.includes('half board') || rt.includes('half board') || rt.includes('demi-pension');
  }
  if (t === 'FB') {
    if (FB_CODES.includes(rb)) return true;
    return rbn.includes('pension complète') || rbn.includes('pension complete') || rbn.includes('full board') || mn.includes('pension complète') || mn.includes('full board') || rt.includes('full board') || rt.includes('pension complète');
  }
  if (t === 'AI') {
    if (AI_CODES.includes(rb)) return true;
    return rbn.includes('tout compris') || rbn.includes('all inclusive') || rbn.includes('all-inclusive') || mn.includes('tout compris') || mn.includes('all inclusive') || rt.includes('all inclusive') || rt.includes('tout compris');
  }
  return rb === t || mb === t;
}

export function hotelMatchesMeal(h, target) {
  if (!target) return true;
  return matchesMealItem(h, target)
    || (Array.isArray(h?.agreements) && h.agreements.some((a) => matchesMealItem(a, target)))
    || (Array.isArray(h?.rooms) && h.rooms.some((r) => matchesMealItem(r, target)));
}

export function isOfferRefundable(item, nowMs = Date.now()) {
  if (!item) return false;
  if (item.has_refundable_offer === true || item.is_fully_refundable === true) return true;
  if (item.is_fully_refundable === false && item.has_refundable_offer !== true) return false;
  const dl = item.best_refundable_deadline || item.cancellation_deadline || item.deadline;
  if (dl) {
    const d = new Date(dl);
    return !isNaN(d.getTime()) && d.getTime() > nowMs;
  }
  return false;
}

export function hotelHasRefundableOffer(h, nowMs = Date.now()) {
  if (!h) return false;
  if (h.has_refundable_offer === true) return true;
  if (Array.isArray(h.agreements) && h.agreements.length > 0) {
    return h.agreements.some((a) => isOfferRefundable(a, nowMs));
  }
  if (Array.isArray(h.rooms) && h.rooms.length > 0) {
    return h.rooms.some((r) => isOfferRefundable(r, nowMs));
  }
  return isOfferRefundable(h, nowMs);
}

export function hotelHasNonRefundableOffer(h, nowMs = Date.now()) {
  if (!h) return true;
  if (Array.isArray(h.agreements) && h.agreements.length > 0) {
    return h.agreements.some((a) => !isOfferRefundable(a, nowMs));
  }
  if (Array.isArray(h.rooms) && h.rooms.length > 0) {
    return h.rooms.some((r) => !isOfferRefundable(r, nowMs));
  }
  return !isOfferRefundable(h, nowMs);
}

export function hotelMatchesView(h, viewType) {
  if (!viewType) return true;
  const vTarget = String(viewType).toLowerCase();
  const matchText = (text) => {
    if (vTarget === 'kaaba_haram') return KAABA_REGEX.test(text) || HARAM_REGEX.test(text);
    if (vTarget === 'kaaba') return KAABA_REGEX.test(text);
    if (vTarget === 'haram') return HARAM_REGEX.test(text);
    return false;
  };
  const hotelText = `${h?.name || ''} ${h?.hotel_name || ''} ${h?.description || ''}`;
  if (matchText(hotelText)) return true;
  if (Array.isArray(h?.agreements) && h.agreements.some((a) => matchText(`${a.room_type || ''} ${a.room_name || ''} ${a.room_basis_name || ''} ${a.title || ''}`))) {
    return true;
  }
  if (Array.isArray(h?.rooms) && h.rooms.some((r) => matchText(`${r.room_type || ''} ${r.room_name || ''} ${r.room_basis_name || ''} ${r.title || ''}`))) {
    return true;
  }
  return false;
}

export function hotelMatchesAvailability(h, availabilityType) {
  if (!availabilityType || availabilityType === 'all') return true;
  const checkAg = (ag) => {
    if (!ag) return false;
    const isOnReq = Boolean(ag.is_on_request || ag.available === false || ag.availability_type === 'on_request');
    return availabilityType === 'on_request' ? isOnReq : !isOnReq;
  };
  if (Array.isArray(h?.agreements) && h.agreements.length > 0) {
    return h.agreements.some(checkAg);
  }
  if (availabilityType === 'on_request') {
    return Boolean(h?.is_on_request || h?.has_on_request || h?.availability_type === 'on_request');
  }
  return Boolean(h?.has_immediate || (!h?.is_on_request && h?.is_available !== false));
}

export function resolveEffectiveCancellationPolicy(filters) {
  if (filters?.cancellationPolicy && filters.cancellationPolicy !== 'all') {
    return filters.cancellationPolicy;
  }
  if (filters?.refundableOnly) {
    return 'refundable';
  }
  return 'all';
}

export function applyHotelFilters(hotels, filters = {}, sortBy = 'price_asc', nowMs = Date.now()) {
  let list = Array.isArray(hotels) ? [...hotels] : [];

  if (filters.searchName && String(filters.searchName).trim()) {
    const term = String(filters.searchName).trim().toLowerCase();
    list = list.filter((h) => {
      const name = (h.name || h.hotel_name || '').toLowerCase();
      const city = (h.city || h.hotel_city || '').toLowerCase();
      const addr = (h.address || '').toLowerCase();
      return name.includes(term) || city.includes(term) || addr.includes(term);
    });
  }

  if (filters.minPrice !== null && filters.minPrice !== '' && !isNaN(Number(filters.minPrice)) && Number(filters.minPrice) > 0) {
    const minP = Number(filters.minPrice);
    list = list.filter((h) => hotelPrice(h) >= minP);
  }

  if (filters.maxPrice !== null && filters.maxPrice !== '' && !isNaN(Number(filters.maxPrice)) && Number(filters.maxPrice) > 0) {
    const maxP = Number(filters.maxPrice);
    list = list.filter((h) => hotelPrice(h) <= maxP);
  }

  if (Array.isArray(filters.selectedStars) && filters.selectedStars.length > 0) {
    const allowed = filters.selectedStars.map(Number).filter((n) => !isNaN(n) && n >= 0 && n <= 5);
    if (allowed.length > 0) {
      list = list.filter((h) => allowed.includes(hotelStars(h)));
    }
  } else if (filters.minStars) {
    const minS = Number(filters.minStars);
    list = list.filter((h) => hotelStars(h) >= minS);
  }

  if (filters.mealBasis) {
    list = list.filter((h) => hotelMatchesMeal(h, filters.mealBasis));
  }

  if (filters.locationCode) {
    const targetLoc = String(filters.locationCode).trim();
    list = list.filter((h) => String(h.location_code || '').trim() === targetLoc);
  }

  if (filters.maxDistanceKm !== null && filters.maxDistanceKm !== '' && !isNaN(Number(filters.maxDistanceKm)) && Number(filters.maxDistanceKm) > 0) {
    const maxDist = Number(filters.maxDistanceKm);
    list = list.filter((h) => {
      const d = hotelDistanceKm(h);
      return d !== null && d <= maxDist;
    });
  }

  if (filters.viewType) {
    list = list.filter((h) => hotelMatchesView(h, filters.viewType));
  }

  if (filters.availabilityType && filters.availabilityType !== 'all') {
    list = list.filter((h) => hotelMatchesAvailability(h, filters.availabilityType));
  }

  if (filters.specialOffersOnly) {
    list = list.filter((h) => hotelHasSpecialOffer(h));
  }

  if (filters.promoOnly) {
    list = list.filter((h) => hotelIsPromo(h));
  }

  const policy = resolveEffectiveCancellationPolicy(filters);
  if (policy === 'refundable') {
    list = list.filter((h) => hotelHasRefundableOffer(h, nowMs));
  } else if (policy === 'non_refundable') {
    list = list.filter((h) => hotelHasNonRefundableOffer(h, nowMs));
  }

  const comparePriceAsc = (a, b) => (
    hotelPrice(a) - hotelPrice(b)
    || hotelStars(b) - hotelStars(a)
    || (a.hotel_name || a.name || '').localeCompare(b.hotel_name || b.name || '')
  );

  switch (sortBy) {
    case 'price_asc':
      list.sort(comparePriceAsc);
      break;
    case 'price_desc':
      list.sort((a, b) => (
        hotelPrice(b) - hotelPrice(a)
        || hotelStars(b) - hotelStars(a)
        || (a.hotel_name || a.name || '').localeCompare(b.hotel_name || b.name || '')
      ));
      break;
    case 'distance_asc':
      list.sort((a, b) => {
        const da = hotelDistanceKm(a);
        const db = hotelDistanceKm(b);
        if (da !== null && db !== null) {
          if (da !== db) return da - db;
          return comparePriceAsc(a, b);
        }
        if (da !== null) return -1;
        if (db !== null) return 1;
        return comparePriceAsc(a, b);
      });
      break;
    case 'special_first':
      list.sort((a, b) => {
        const sa = hotelHasSpecialOffer(a) ? 1 : 0;
        const sb = hotelHasSpecialOffer(b) ? 1 : 0;
        if (sb !== sa) return sb - sa;
        const da = hotelMaxDiscount(a);
        const db = hotelMaxDiscount(b);
        if (db !== da) return db - da;
        const pa = hotelIsPromo(a) ? 1 : 0;
        const pb = hotelIsPromo(b) ? 1 : 0;
        if (pb !== pa) return pb - pa;
        return comparePriceAsc(a, b);
      });
      break;
    case 'stars_desc':
      list.sort((a, b) => hotelStars(b) - hotelStars(a) || comparePriceAsc(a, b));
      break;
    case 'name_asc':
      list.sort((a, b) => (a.hotel_name || a.name || '').localeCompare(b.hotel_name || b.name || ''));
      break;
  }

  return list;
}

export function computePriceBounds(hotels) {
  if (!Array.isArray(hotels) || hotels.length === 0) return { min: 0, max: 0 };
  let min = Infinity;
  let max = 0;
  for (const h of hotels) {
    const p = hotelPrice(h);
    if (p > 0) {
      if (p < min) min = p;
      if (p > max) max = p;
    }
  }
  return { min: min === Infinity ? 0 : Math.floor(min), max: Math.ceil(max) };
}

export function computeAvailableLocations(hotels) {
  const map = new Map();
  for (const h of hotels || []) {
    const code = String(h?.location_code || '').trim();
    const label = String(h?.location_name || '').trim();
    if (!code || !label) continue;
    const prev = map.get(code) || { code, label, count: 0 };
    prev.count += 1;
    map.set(code, prev);
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

export function computeHotelFilterCounts(hotels, nowMs = Date.now()) {
  const list = Array.isArray(hotels) ? hotels : [];
  const stars = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const meals = { RO: 0, RB: 0, RD: 0, FB: 0, AI: 0 };
  const distance = { 1: 0, 2: 0, 3: 0, 5: 0, 10: 0, 20: 0, withCoords: 0, maxKm: 0 };
  let refundable = 0;
  let nonRefundable = 0;
  let immediate = 0;
  let onRequest = 0;
  let specialOffers = 0;
  let promo = 0;

  for (const h of list) {
    const s = hotelStars(h);
    if (stars[s] !== undefined) stars[s]++;
    for (const m of ['RO', 'RB', 'RD', 'FB', 'AI']) {
      if (hotelMatchesMeal(h, m)) meals[m]++;
    }
    const dist = hotelDistanceKm(h);
    if (dist !== null) {
      distance.withCoords++;
      if (dist > distance.maxKm) distance.maxKm = dist;
      if (dist <= 1) distance[1]++;
      if (dist <= 2) distance[2]++;
      if (dist <= 3) distance[3]++;
      if (dist <= 5) distance[5]++;
      if (dist <= 10) distance[10]++;
      if (dist <= 20) distance[20]++;
    }
    if (hotelHasRefundableOffer(h, nowMs)) refundable++;
    if (hotelHasNonRefundableOffer(h, nowMs)) nonRefundable++;
    if (hotelMatchesAvailability(h, 'immediate')) immediate++;
    if (hotelMatchesAvailability(h, 'on_request')) onRequest++;
    if (hotelHasSpecialOffer(h)) specialOffers++;
    if (hotelIsPromo(h)) promo++;
  }

  return { total: list.length, stars, meals, distance, refundable, nonRefundable, immediate, onRequest, specialOffers, promo };
}

export function parseFiltersFromQuery(q = {}) {
  const f = createDefaultFilters();
  if (q.f_name) f.searchName = String(q.f_name);
  if (q.f_min_price && !isNaN(Number(q.f_min_price)) && Number(q.f_min_price) > 0) f.minPrice = Number(q.f_min_price);
  if (q.f_max_price && !isNaN(Number(q.f_max_price)) && Number(q.f_max_price) > 0) f.maxPrice = Number(q.f_max_price);
  if (q.f_stars !== undefined && q.f_stars !== '') {
    f.selectedStars = String(q.f_stars).split(',').map(Number).filter((n) => !isNaN(n) && n >= 0 && n <= 5);
  } else if (q.stars && !isNaN(Number(q.stars)) && Number(q.stars) >= 1) {
    f.selectedStars = [Number(q.stars)];
  }
  if (q.f_meal) f.mealBasis = String(q.f_meal).toUpperCase();
  if (q.f_loc) f.locationCode = String(q.f_loc);
  const rawMaxDist = q.f_max_dist ?? q.max_distance_km;
  if (rawMaxDist !== undefined && rawMaxDist !== '' && !isNaN(Number(rawMaxDist)) && Number(rawMaxDist) > 0) {
    f.maxDistanceKm = Number(rawMaxDist);
  }
  if (q.f_view) f.viewType = String(q.f_view);
  if (q.f_avail && ['immediate', 'on_request'].includes(String(q.f_avail))) f.availabilityType = String(q.f_avail);
  if (q.f_special === '1' || q.f_special === 'true') f.specialOffersOnly = true;
  if (q.f_promo === '1' || q.f_promo === 'true') f.promoOnly = true;
  if (q.f_cxl && ['refundable', 'non_refundable'].includes(String(q.f_cxl))) {
    f.cancellationPolicy = String(q.f_cxl);
    f.refundableOnly = f.cancellationPolicy === 'refundable';
  } else if (q.refundable_only === '1' || q.refundable_only === 'true' || q.refundable_only === true) {
    f.cancellationPolicy = 'refundable';
    f.refundableOnly = true;
  }
  const sortBy = ['price_asc', 'price_desc', 'distance_asc', 'special_first', 'stars_desc', 'name_asc'].includes(String(q.sort || ''))
    ? String(q.sort)
    : 'price_asc';
  const page = Math.max(1, parseInt(String(q.page || '1'), 10) || 1);
  return { filters: f, sortBy, page };
}

export function serializeFiltersToQuery(baseQuery = {}, filters = {}, sortBy = 'price_asc', page = 1) {
  const next = { ...baseQuery };
  const filterKeys = ['f_name', 'f_min_price', 'f_max_price', 'f_stars', 'f_meal', 'f_loc', 'f_max_dist', 'max_distance_km', 'f_view', 'f_avail', 'f_cxl', 'f_special', 'f_promo', 'refundable_only', 'sort', 'page'];
  for (const k of filterKeys) delete next[k];

  if (filters.searchName && String(filters.searchName).trim()) next.f_name = String(filters.searchName).trim();
  if (filters.minPrice && Number(filters.minPrice) > 0) next.f_min_price = String(Number(filters.minPrice));
  if (filters.maxPrice && Number(filters.maxPrice) > 0) next.f_max_price = String(Number(filters.maxPrice));
  if (Array.isArray(filters.selectedStars) && filters.selectedStars.length > 0) {
    next.f_stars = filters.selectedStars.join(',');
  }
  if (filters.mealBasis) next.f_meal = String(filters.mealBasis);
  if (filters.locationCode) next.f_loc = String(filters.locationCode);
  if (filters.maxDistanceKm !== null && filters.maxDistanceKm !== '' && Number(filters.maxDistanceKm) > 0) {
    next.f_max_dist = String(Number(filters.maxDistanceKm));
  }
  if (filters.viewType) next.f_view = String(filters.viewType);
  if (filters.availabilityType && filters.availabilityType !== 'all') next.f_avail = String(filters.availabilityType);
  if (filters.specialOffersOnly) next.f_special = '1';
  if (filters.promoOnly) next.f_promo = '1';
  const effPolicy = resolveEffectiveCancellationPolicy(filters);
  if (effPolicy !== 'all') next.f_cxl = effPolicy;
  if (sortBy && sortBy !== 'price_asc') next.sort = sortBy;
  if (page && page > 1) next.page = String(page);

  return next;
}
