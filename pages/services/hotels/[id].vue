<template>
  <div
    class="hotel-detail-page"
    :class="{ 'dark-theme': isDark }"
    :style="{
      '--site-header-h': siteHeaderHeight + 'px',
      '--top-nav-h': topNavHeight + 'px'
    }"
  >
    <!-- ─── STICKY TOP NAV BAR (Retour aux résultats + Breadcrumbs) ─── -->
    <div ref="topNavWrapperRef" class="detail-sticky-nav-bar">
      <div class="detail-nav-inner">
        <button id="back-to-results-btn" class="nav-back-btn" @click="goBack">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="nav-arrow">
            <path fill-rule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clip-rule="evenodd"/>
          </svg>
          Retour aux résultats
        </button>

        <div class="breadcrumb-trail" v-if="hotel">
          <span class="bc-item" @click="navigateTo('/services/hotels')">Hôtels</span>
          <span class="bc-sep">/</span>
          <span class="bc-item">{{ hotel.hotel_city }}</span>
          <span class="bc-sep">/</span>
          <span class="bc-active">{{ hotel.hotel_name }}</span>
        </div>
      </div>
    </div>

    <div class="page-container">

      <!-- ─── Loading Skeleton ──────────────────────────────────────── -->
      <div v-if="loadingHotel" class="detail-skeleton">
        <div class="sk-hero-box"></div>
        <div class="sk-grid-split">
          <div class="sk-main-col">
            <div class="sk-card-line h-40"></div>
            <div class="sk-card-line h-120"></div>
            <div class="sk-card-line h-120"></div>
          </div>
          <div class="sk-side-col">
            <div class="sk-card-line h-200"></div>
          </div>
        </div>
      </div>

      <!-- ─── Main Content Layout ──────────────────────────────────── -->
      <div v-else-if="hotel" class="hotel-content-grid">

        <!-- ════════════ LEFT MAIN COLUMN ════════════ -->
        <main class="hotel-main-col">

          <!-- ── Hotel Header & Gallery Card ── -->
          <section class="hotel-hero-card" id="hotel-showcase">
            <div class="gallery-wrapper">
              <div class="main-image-viewport">
                <img
                  :src="activePhoto"
                  :alt="hotel.hotel_name"
                  class="hotel-primary-img"
                  @error="onImageError"
                />
                <div class="image-gradient-overlay"></div>

                <!-- Live Loading Indicator for Photos HD -->
                <div v-if="loadingOffersAndImages" class="gallery-live-loading-chip">
                  <span class="btn-spinner btn-spinner-xs"></span>
                  <span>Chargement des photos HD...</span>
                </div>

                <!-- Stars overlay -->
                <div class="hero-stars-badge" v-if="hotel.stars > 0">
                  <UIcon v-for="s in hotel.stars" :key="s" name="i-heroicons-star-20-solid" class="w-4 h-4 text-amber-400 inline" />
                  <UIcon v-for="s in (5 - hotel.stars)" :key="'off'+s" name="i-heroicons-star-20-solid" class="w-4 h-4 text-slate-300 dark:text-slate-600 inline" />
                </div>

                <!-- Category / Classification badge -->
                <span v-if="hotel.stars > 0" class="hero-category-chip">Hôtel {{ hotel.stars }} étoile{{ hotel.stars > 1 ? 's' : '' }}</span>
                <span v-else class="hero-category-chip">{{ hotel.classification_label || 'Établissement Touristique' }}</span>
              </div>

              <!-- Thumbnails row -->
              <div v-if="hotelPhotos.length > 1" class="gallery-thumbs-row">
                <button
                  v-for="(photo, pIdx) in hotelPhotos.slice(0, 8)"
                  :key="photo"
                  type="button"
                  class="thumb-btn"
                  :class="{ active: activePhoto === photo }"
                  @click="activePhoto = photo"
                >
                  <img :src="photo" :alt="`Photo ${pIdx + 1}`" class="thumb-img" @error="onThumbError($event, photo)" />
                </button>
              </div>
            </div>

            <!-- Hotel Identity & Location -->
            <div class="hotel-info-block">
              <div class="hotel-name-row">
                <div>
                  <h1 class="hotel-heading">{{ hotel.hotel_name }}</h1>
                  <p class="hotel-address-line">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="pin-icon">
                      <path fill-rule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 002.273 1.765 11.842 11.842 0 00.976.544l.062.029.018.008.006.003zM10 11.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" clip-rule="evenodd"/>
                    </svg>
                    <span>{{ hotel.address || hotel.hotel_city }}</span>
                  </p>
                  <div v-if="hotel.zone_name || hotel.location_name || hotel.distance_label || hotel.distances?.airport_km || hotel.distances?.metro_km" class="hotel-distance-meta-row">
                    <span v-if="hotel.zone_name" class="dist-meta-badge">
                      {{ hotel.zone_name }}
                    </span>
                    <span v-if="hotel.location_name" class="dist-meta-badge">
                      {{ hotel.location_name }}
                    </span>
                    <span v-if="hotel.distance_label" class="dist-meta-badge dist-meta-center">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-3.5 h-3.5">
                        <path fill-rule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 002.273 1.765 11.842 11.842 0 00.976.544l.062.029.018.008.006.003zM10 11.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" clip-rule="evenodd"/>
                      </svg>
                      <span>{{ hotel.distance_label }}</span>
                    </span>
                    <span v-if="hotel.distances?.metro_km" class="dist-meta-badge">
                      Métro : {{ hotel.distances.metro_km }} km
                    </span>
                    <span v-if="hotel.distances?.airport_km" class="dist-meta-badge">
                      Aéroport : {{ hotel.distances.airport_km }} km
                    </span>
                  </div>
                </div>
              </div>

              <!-- Highlight Facilities Chips -->
              <div class="hotel-highlights-chips">
                <span class="highlight-chip">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="chip-svg"><path fill-rule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clip-rule="evenodd"/></svg>
                  Confirmation certifiée Bouazize Travel
                </span>
                <span class="highlight-chip">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="chip-svg"><path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"/></svg>
                  Wi-Fi gratuit
                </span>
                <span class="highlight-chip">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="chip-svg"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clip-rule="evenodd"/></svg>
                  Réception 24h/24
                </span>
                <span class="highlight-chip">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="chip-svg"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
                  Climatisation
                </span>
              </div>
            </div>
          </section>

          <!-- ── AVAILABLE ROOMS & OFFERS (CHAMBRES & OFFRES DISPONIBLES) ── -->
          <section class="section-card" id="rooms-and-offers-section">
            <div class="section-card-head">
              <div class="head-left">
                <div class="head-icon gold-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z"/>
                    <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.432z"/>
                  </svg>
                </div>
                <div>
                  <h2 class="head-title">Chambres &amp; Offres Disponibles</h2>
                  <p class="head-sub">
                    Sélectionnez votre type de chambre pour vos dates ({{ hotelStore.nights }} nuits, {{ hotelStore.searchForm.check_in }} → {{ hotelStore.searchForm.check_out }})
                  </p>
                </div>
              </div>

              <div class="room-offers-count">
                <span class="count-badge" v-if="!loadingOffersAndImages">{{ availableAgreements.length }} offre(s)</span>
                <span class="count-badge count-loading" v-else>
                  <span class="btn-spinner btn-spinner-xs"></span> Recherche...
                </span>
              </div>
            </div>

            <!-- Live Loading Feedback Banner for Offers & Photos -->
            <div v-if="loadingOffersAndImages" class="offers-live-feedback-box">
              <div class="feedback-pulse-spinner">
                <span class="btn-spinner btn-spinner-md"></span>
              </div>
              <div class="feedback-text-wrap">
                <h4 class="feedback-main-title">Interrogation des offres en temps réel...</h4>
                <p class="feedback-main-sub">
                  Vérification en temps réel des disponibilités pour récupérer toutes les formules de chambres, options repas et tarifs actualisés.
                </p>
              </div>
            </div>

            <!-- Verified Live Badge when loaded -->
            <div v-else-if="availableAgreements.length > 0" class="offers-live-verified-badge">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4 verified-check-icon">
                <path fill-rule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clip-rule="evenodd"/>
              </svg>
              <span>{{ availableAgreements.length }} formule(s) vérifiée(s) en direct avec confirmation immédiate.</span>
            </div>

            <!-- Offers Filter & Sort Bar -->
            <div class="offers-filter-bar">
              <!-- Top Row: Availability, Policy & View Tabs + Selectors/Sort -->
              <div class="offers-filter-top-row">
                <div class="filter-pills-group">
                  <button
                    type="button"
                    class="filter-pill"
                    :class="{ active: offersFilter === 'all' && viewFilter === 'all' && selectedMealPlan === 'all' && availabilityFilter === 'all' && !specialOffersOnly }"
                    @click="resetOffersFilters"
                  >
                    <span>Toutes les offres</span>
                    <span class="pill-count-tag">{{ availableAgreements.length }}</span>
                  </button>

                  <!-- Special Offers Filter Pill -->
                  <button
                    v-if="specialOffersRoomsCount > 0"
                    type="button"
                    class="filter-pill filter-pill-special"
                    :class="{ active: specialOffersOnly }"
                    @click="specialOffersOnly = !specialOffersOnly"
                  >
                    <span>★ Offres spéciales</span>
                    <span class="pill-count-tag">{{ specialOffersRoomsCount }}</span>
                  </button>

                  <!-- Immediate Confirmation Filter Pill -->
                  <button
                    type="button"
                    class="filter-pill filter-pill-immediate"
                    :class="{ active: availabilityFilter === 'immediate' }"
                    @click="toggleAvailabilityFilter('immediate')"
                  >
                    <span>Immédiat</span>
                    <span v-if="immediateRoomsCount > 0" class="pill-count-tag">
                      {{ immediateRoomsCount }}
                    </span>
                  </button>

                  <!-- On Request Filter Pill -->
                  <button
                    type="button"
                    class="filter-pill filter-pill-on-request"
                    :class="{ active: availabilityFilter === 'on_request' }"
                    @click="toggleAvailabilityFilter('on_request')"
                  >
                    <span>Sur demande</span>
                    <span v-if="onRequestRoomsCount > 0" class="pill-count-tag">
                      {{ onRequestRoomsCount }}
                    </span>
                  </button>

                  <!-- Kaaba / Haram View Filter Pill (only shown for Saudi/Haram hotels or rooms with Kaaba/Haram view) -->
                  <button
                    v-if="isSaudiHotel || kaabaHaramRoomsCount > 0"
                    type="button"
                    class="filter-pill filter-pill-kaaba"
                    :class="{ active: viewFilter === 'kaaba_haram' || viewFilter === 'kaaba' || viewFilter === 'haram' }"
                    @click="toggleViewFilter('kaaba_haram')"
                    :title="'Filtrer les chambres avec vue sur la Kaaba ou le Haram'"
                  >
                    <span>Vue Kaaba &amp; Haram</span>
                    <span v-if="kaabaHaramRoomsCount > 0" class="pill-count-tag">
                      {{ kaabaHaramRoomsCount }}
                    </span>
                  </button>

                  <!-- Free Cancellation Filter Pill -->
                  <button
                    type="button"
                    class="filter-pill"
                    :class="{ active: offersFilter === 'refundable' }"
                    @click="offersFilter = (offersFilter === 'refundable' ? 'all' : 'refundable')"
                  >
                    <span>Annulation Gratuite</span>
                  </button>
                </div>

                <!-- Right: Detailed Selectors (Régime de repas + Dispo + View + Sort) -->
                <div class="offers-selectors-group">
                  <!-- Régime de repas Dropdown -->
                  <div class="offers-select-item">
                    <label for="offers-meal-select" class="offers-select-label">
                      <span>Régime :</span>
                    </label>
                    <select id="offers-meal-select" v-model="selectedMealPlan" class="offers-custom-select">
                      <option value="all">Tous les régimes</option>
                      <option value="RO">Chambre seule (RO)</option>
                      <option value="RB">Petit-déjeuner inclus (BB / RB)</option>
                      <option value="RD">Demi-pension (HB / RD)</option>
                      <option value="FB">Pension complète (FB)</option>
                      <option value="AI">Tout compris (AI)</option>
                    </select>
                  </div>

                  <!-- Disponibilité Dropdown -->
                  <div class="offers-select-item">
                    <label for="offers-avail-select" class="offers-select-label">
                      <span>Dispo :</span>
                    </label>
                    <select id="offers-avail-select" v-model="availabilityFilter" class="offers-custom-select">
                      <option value="all">Toutes les offres</option>
                      <option value="immediate">Confirmation immédiate</option>
                      <option value="on_request">Sur demande</option>
                    </select>
                  </div>

                  <!-- Vue Dropdown (Kaaba / Haram / Toutes) -->
                  <div class="offers-select-item" v-if="isSaudiHotel || kaabaHaramRoomsCount > 0">
                    <label for="offers-view-select" class="offers-select-label">
                      <span>Vue :</span>
                    </label>
                    <select id="offers-view-select" v-model="viewFilter" class="offers-custom-select">
                      <option value="all">Toutes les vues</option>
                      <option value="kaaba_haram">Vue Kaaba &amp; Haram</option>
                      <option value="kaaba">Vue Kaaba uniquement</option>
                      <option value="haram">Vue Haram uniquement</option>
                    </select>
                  </div>

                  <!-- Sort Wrap -->
                  <div class="offers-select-item">
                    <label for="offers-sort-select" class="offers-select-label">
                      <span>Trier :</span>
                    </label>
                    <select id="offers-sort-select" v-model="offersSortOrder" class="offers-custom-select">
                      <option value="price_asc">Prix croissant</option>
                      <option value="price_desc">Prix décroissant</option>
                      <option value="special_first">Offres spéciales en premier</option>
                      <option value="name_asc">Chambre (A - Z)</option>
                    </select>
                  </div>
                </div>
              </div>

              <!-- Bottom Row: Meal Plan Quick Filters + Reset Action -->
              <div class="offers-filter-sub-row">
                <div class="meal-pills-strip">
                  <span class="filter-strip-label">Pension :</span>
                  <button
                    type="button"
                    class="filter-pill filter-pill-meal"
                    :class="{ active: selectedMealPlan === 'RB' || offersFilter === 'breakfast' }"
                    @click="toggleMealFilter('RB')"
                  >
                    <span>Petit-déjeuner (BB)</span>
                  </button>
                  <button
                    type="button"
                    class="filter-pill filter-pill-meal"
                    :class="{ active: selectedMealPlan === 'RD' || offersFilter === 'half_board' }"
                    @click="toggleMealFilter('RD')"
                  >
                    <span>Demi-pension (HB)</span>
                  </button>
                  <button
                    type="button"
                    class="filter-pill filter-pill-meal"
                    :class="{ active: selectedMealPlan === 'FB' || offersFilter === 'full_board' }"
                    @click="toggleMealFilter('FB')"
                  >
                    <span>Pension complète (FB)</span>
                  </button>
                  <button
                    type="button"
                    class="filter-pill filter-pill-meal"
                    :class="{ active: selectedMealPlan === 'RO' || offersFilter === 'room_only' }"
                    @click="toggleMealFilter('RO')"
                  >
                    <span>Logement seul (RO)</span>
                  </button>
                </div>

                <div class="filter-sub-meta">
                  <button
                    v-if="offersFilter !== 'all' || viewFilter !== 'all' || selectedMealPlan !== 'all' || availabilityFilter !== 'all' || specialOffersOnly"
                    type="button"
                    class="reset-inline-filters-btn"
                    @click="resetOffersFilters"
                  >
                    Réinitialiser
                  </button>
                  <span class="filtered-count-indicator">
                    <strong>{{ filteredAgreements.length }}</strong> / {{ availableAgreements.length }} affichée(s)
                  </span>
                </div>
              </div>
            </div>

            <!-- List of Room Offers -->
            <div class="room-offers-list">
              <!-- Skeletons while offers are loading -->
              <div v-if="loadingOffersAndImages" class="room-offers-skeleton-group">
                <div v-for="sk in 3" :key="sk" class="room-offer-card room-offer-skeleton-card">
                  <div class="sk-body">
                    <div class="sk-line w-60 h-20"></div>
                    <div class="sk-line w-40 h-14"></div>
                    <div class="sk-line w-80 h-14"></div>
                  </div>
                  <div class="sk-side">
                    <div class="sk-line w-50 h-28"></div>
                    <div class="sk-line w-80 h-36"></div>
                  </div>
                </div>
              </div>

              <!-- Real offers rendered ONLY when not loading and agreements exist -->
              <template v-else-if="filteredAgreements.length > 0">
                <div
                  v-for="(agreement, agIdx) in filteredAgreements"
                  :key="agreement.agreement_id || agIdx"
                  :id="`room-offer-${agIdx}`"
                  class="room-offer-card"
                  :class="{
                    'selected-offer': selectedAgreement?.agreement_id === agreement.agreement_id
                  }"
                >
                <!-- Room Card Header / Main Info -->
                <div class="room-card-content">

                  <!-- Room Details Left -->
                  <div class="room-info-col">
                    <div class="room-type-title">
                      <h3>{{ agreement.room_type || hotel.room_basis_name || 'Chambre Standard' }}</h3>
                      <span v-if="isSpecialAgreement(agreement)" class="special-offer-pill">
                        ★ Offre spéciale<template v-if="agreement.discount_percent > 0"> -{{ agreement.discount_percent }}%</template>
                      </span>
                      <span v-if="agreement.is_on_request || agreement.available === false" class="on-request-pill" title="Sous réserve de confirmation du fournisseur (24-48h)">
                        Sur demande
                      </span>
                      <span v-else class="immediate-pill" title="Confirmation immédiate garantie">
                        Confirmation immédiate
                      </span>
                      <span v-if="isKaabaView(agreement)" class="kaaba-view-pill">
                        Vue Kaaba
                      </span>
                      <span v-else-if="isHaramView(agreement)" class="haram-view-pill">
                        Vue Haram
                      </span>
                      <span v-if="selectedAgreement?.agreement_id === agreement.agreement_id" class="current-selected-badge">
                        Offre choisie
                      </span>
                    </div>

                    <div v-if="Array.isArray(agreement.rooms_breakdown) && agreement.rooms_breakdown.length" class="room-features-meta" style="flex-wrap: wrap; gap: 6px;">
                      <span
                        v-for="(rbItem, rbIdx) in agreement.rooms_breakdown"
                        :key="rbIdx"
                        class="meta-tag"
                        style="font-weight: 600;"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="meta-ico"><path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z"/></svg>
                        {{ rbItem.summary }}
                      </span>
                    </div>
                    <div v-else class="room-features-meta">
                      <span class="meta-tag">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="meta-ico"><path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z"/></svg>
                        {{ hotelStore.searchForm.adults || 2 }} Adulte(s)<template v-if="hotelStore.searchForm.children"> + {{ hotelStore.searchForm.children }} Enfant(s)</template>
                      </span>
                      <span class="meta-tag">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="meta-ico"><path fill-rule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clip-rule="evenodd"/></svg>
                        Salle de bain privée
                      </span>
                      <span class="meta-tag">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="meta-ico"><path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"/></svg>
                        Wi-Fi Gratuit
                      </span>
                    </div>

                    <!-- Meal plan & Refund conditions -->
                    <div class="room-perks-row">
                      <div class="perk-item" :class="agreement.room_basis === 'RO' ? 'perk-muted' : 'perk-green'">
                        <span class="perk-bullet">●</span>
                        <strong>{{ agreement.room_basis_name || roomBasisLabel(agreement.room_basis) }}</strong>
                        <span v-if="agreement.meal_basis && agreement.meal_basis !== 'X'" class="meal-sub">
                          (Petit-déjeuner: {{ agreement.breakfast_type || mealBasisLabel(agreement.meal_basis) }})
                        </span>
                      </div>

                      <!-- Cancellation deadline -->
                      <div class="perk-item" :class="agreement.is_fully_refundable ? 'perk-green' : 'perk-amber'">
                        <span class="perk-bullet">●</span>
                        <span v-if="agreement.is_fully_refundable && agreement.deadline">
                          Annulation <strong>GRATUITE</strong> jusqu'au {{ formatDate(agreement.deadline) }}
                        </span>
                        <span v-else-if="agreement.is_fully_refundable">
                          Annulation <strong>GRATUITE</strong>
                        </span>
                        <span v-else>
                          Tarif non-remboursable
                        </span>
                      </div>
                    </div>

                    <!-- Clean MyGo-Style On-Demand Conditions & Remarks Button (No Red Inline Box) -->
                    <div
                      v-if="hasOfferDetails(agreement)"
                      class="offer-details-trigger-row"
                    >
                      <button
                        type="button"
                        class="offer-details-btn"
                        :class="{ 'is-special': isSpecialAgreement(agreement) }"
                        @click.stop="openOfferDetailsModal(agreement)"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="offer-details-ico">
                          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clip-rule="evenodd" />
                        </svg>
                        <span>{{ isSpecialAgreement(agreement) ? '★ Offre spéciale & Remarques' : 'Conditions & Remarques' }}</span>
                      </button>
                      <span v-if="agreement.city_tax_summary" class="offer-tax-pill">
                        Taxe locale sur place
                      </span>
                    </div>
                  </div>

                  <!-- Price & Action Column Right -->
                  <div class="room-price-col">
                    <div class="pricing-display">
                      <span class="pricing-duration">{{ hotelStore.nights }} nuit(s) • {{ (Number(hotelStore.searchForm.adults) || 2) + (Number(hotelStore.searchForm.children) || 0) }} voyageur(s)<template v-if="Number(hotelStore.searchForm.rooms) > 1"> ({{ hotelStore.searchForm.rooms }} ch.)</template></span>
                      <div
                        v-if="agreement.original_price_dzd && agreement.original_price_dzd > (agreement.final_price_dzd || agreement.raw_price)"
                        class="offer-old-price-row"
                      >
                        <span class="offer-old-price-val">{{ formatPrice(agreement.original_price_dzd) }} DZD</span>
                        <span v-if="agreement.discount_percent > 0" class="offer-discount-badge">-{{ agreement.discount_percent }}%</span>
                      </div>
                      <div class="pricing-figures">
                        <span class="amount-num">{{ formatPrice(agreement.final_price_dzd || agreement.raw_price) }}</span>
                        <span class="amount-curr">DZD</span>
                      </div>
                      <span class="per-night-estimate">
                        ~ {{ formatPrice(Math.round((agreement.final_price_dzd || agreement.raw_price) / (hotelStore.nights || 1))) }} DZD / nuit
                      </span>
                      <span class="taxes-included">Taxes et frais inclus</span>
                      <template v-if="agreement.net_price_dzd != null">
                        <button type="button" class="net-toggle-btn" @click="toggleNet(agreement.agreement_id)">Net</button>
                        <span v-if="netVisible[agreement.agreement_id]" class="net-value">{{ formatPrice(agreement.net_price_dzd) }} DZD</span>
                      </template>
                    </div>

                    <button
                      type="button"
                      class="select-offer-btn"
                      :class="{ 'btn-selected': selectedAgreement?.agreement_id === agreement.agreement_id }"
                      @click="chooseAgreement(agreement)"
                    >
                      <span v-if="selectedAgreement?.agreement_id === agreement.agreement_id" class="btn-flex">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="check-ico"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
                        Offre sélectionnée
                      </span>
                      <span v-else-if="agreement.is_on_request || agreement.available === false" class="btn-flex" style="background: linear-gradient(135deg, #d97706 0%, #b45309 100%);">
                        Demander la réservation
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="arrow-ico"><path fill-rule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clip-rule="evenodd"/></svg>
                      </span>
                      <span v-else class="btn-flex">
                        Choisir cette chambre
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="arrow-ico"><path fill-rule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clip-rule="evenodd"/></svg>
                      </span>
                    </button>
                  </div>

                </div>
                </div>
              </template>

              <!-- Empty state when filters hide all offers -->
              <div v-else-if="availableAgreements.length > 0" class="no-offers-empty-state">
                <div class="empty-icon-circle">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="empty-state-svg">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                </div>
                <h4 class="empty-state-title">Aucune offre ne correspond à vos filtres</h4>
                <p class="empty-state-text">
                  Certaines formules sont masquées par vos critères de filtrage actifs (Régime de repas ou Vue).
                </p>
                <div class="empty-state-actions">
                  <button type="button" class="empty-back-btn cursor-pointer" @click="resetOffersFilters">
                    ↺ Réinitialiser les filtres d'offres
                  </button>
                </div>
              </div>

              <!-- Empty state when not loading and no agreements exist -->
              <div v-else class="no-offers-empty-state">
                <div class="empty-icon-circle">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="empty-state-svg">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                </div>
                <h4 class="empty-state-title">Aucune offre disponible</h4>
                <p class="empty-state-text">
                  Désolé, aucune formule de chambre n'est disponible pour ces dates ({{ formatDate(hotelStore.searchForm.check_in) }} → {{ formatDate(hotelStore.searchForm.check_out) }})
                  <span v-if="hotelStore.searchForm.rooms > 1">pour {{ hotelStore.searchForm.rooms }} chambres</span>
                  ou cette configuration de voyageurs.
                </p>
                <div class="empty-state-actions">
                  <NuxtLink to="/services/hotels/results" class="empty-back-btn">
                    ← Retourner aux résultats de recherche
                  </NuxtLink>
                </div>
              </div>
            </div>
          </section>

          <!-- ── Modal Popin : Conditions, Taxes & Remarques de l'Offre ── -->
          <Teleport to="body">
            <Transition name="modal-fade">
              <div
                v-if="offerDetailsModalAgreement"
                class="offer-modal-backdrop hotel-detail-page"
                :class="{ 'dark-theme': isDark }"
                @click.self="closeOfferDetailsModal"
              >
                <div class="offer-modal-card" role="dialog" aria-modal="true" aria-labelledby="offer-modal-heading">
                  <div class="offer-modal-header">
                    <div>
                      <span class="offer-modal-kicker">
                        {{ isSpecialAgreement(offerDetailsModalAgreement) ? 'Offre spéciale & Conditions' : 'Conditions & Remarques' }}
                      </span>
                      <h3 id="offer-modal-heading" class="offer-modal-title">
                        {{ offerDetailsModalAgreement.room_type || hotel?.hotel_name }}
                      </h3>
                    </div>
                    <button
                      type="button"
                      class="offer-modal-close"
                      aria-label="Fermer"
                      @click="closeOfferDetailsModal"
                    >
                      &times;
                    </button>
                  </div>

                  <div class="offer-modal-body">
                    <div
                      v-if="isSpecialAgreement(offerDetailsModalAgreement)"
                      class="offer-modal-section offer-modal-section-promo"
                    >
                      <div class="offer-modal-section-title">
                        ★ Offre spéciale active<template v-if="offerDetailsModalAgreement.discount_percent > 0"> (-{{ offerDetailsModalAgreement.discount_percent }}%)</template>
                      </div>
                      <ul v-if="offerDetailsModalAgreement.promo_remarks?.length" class="offer-modal-list">
                        <li v-for="(pr, idx) in offerDetailsModalAgreement.promo_remarks" :key="'om-pr-' + idx">{{ pr }}</li>
                      </ul>
                      <p v-else class="offer-modal-text">
                        Tarif promotionnel préférentiel appliqué directement sur le prix affiché.
                      </p>
                    </div>

                    <div
                      v-if="offerDetailsModalAgreement.city_tax_summary"
                      class="offer-modal-section offer-modal-section-tax"
                    >
                      <div class="offer-modal-section-title">Taxe de séjour (à régler sur place)</div>
                      <p class="offer-modal-text">{{ offerDetailsModalAgreement.city_tax_summary }}</p>
                    </div>

                    <div
                      v-if="offerDetailsModalAgreement.remarks?.length"
                      class="offer-modal-section"
                    >
                      <div class="offer-modal-section-title">Remarques importantes</div>
                      <ul class="offer-modal-list">
                        <li v-for="(rm, idx) in offerDetailsModalAgreement.remarks" :key="'om-rm-' + idx">{{ rm }}</li>
                      </ul>
                    </div>

                    <div class="offer-modal-section">
                      <div class="offer-modal-section-title">Politique d'annulation</div>
                      <p class="offer-modal-text">
                        {{ offerDetailsModalAgreement.cancellation_policy || (offerDetailsModalAgreement.is_fully_refundable ? 'Annulation gratuite selon la date limite indiquée.' : "Tarif non remboursable. Aucun remboursement en cas d'annulation ou de non-présentation.") }}
                      </p>
                    </div>
                  </div>

                  <div class="offer-modal-footer">
                    <button type="button" class="offer-modal-btn-secondary" @click="closeOfferDetailsModal">
                      Fermer
                    </button>
                    <button
                      type="button"
                      class="offer-modal-btn-primary"
                      @click="const ag = offerDetailsModalAgreement; closeOfferDetailsModal(); chooseAgreement(ag)"
                    >
                      Sélectionner cette offre
                    </button>
                  </div>
                </div>
              </div>
            </Transition>
          </Teleport>

          <!-- ── Modal Popin : Coordonnées des Voyageurs ── -->
          <Teleport to="body">
            <Transition name="modal-fade">
              <div
                v-if="showBookingForm"
                class="passenger-modal-backdrop hotel-detail-page"
                :class="{ 'dark-theme': isDark }"
                @click.self="showBookingForm = false"
              >
                <div class="passenger-modal-container" role="dialog" aria-modal="true" aria-labelledby="modal-pax-title">

                  <!-- Modal Header -->
                  <div class="passenger-modal-header">
                    <div class="modal-header-left">
                      <div class="modal-header-icon user-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                          <path fill-rule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clip-rule="evenodd"/>
                        </svg>
                      </div>
                      <div>
                        <h2 id="modal-pax-title" class="modal-title-text">COORDONNÉES DES VOYAGEURS</h2>
                        <p class="modal-subtitle-text">Veuillez renseigner les noms et prénoms tels qu'indiqués sur les pièces d'identité</p>
                      </div>
                    </div>

                    <div class="modal-header-right">
                      <button
                        type="button"
                        class="modal-close-btn"
                        @click="showBookingForm = false"
                        title="Fermer la fenêtre"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- Mini Booking Recap Ribbon in Modal -->
                  <div class="modal-booking-recap-ribbon">
                    <div class="ribbon-item">
                      <span class="ribbon-label">Hôtel :</span>
                      <strong class="ribbon-val">{{ hotel?.hotel_name }}</strong>
                    </div>
                    <div class="ribbon-item">
                      <span class="ribbon-label">Chambre :</span>
                      <strong class="ribbon-val">{{ selectedAgreement?.room_type || 'Chambre Standard' }}</strong>
                    </div>
                    <div class="ribbon-item">
                      <span class="ribbon-label">Séjour :</span>
                      <strong class="ribbon-val">{{ formatDate(hotelStore.searchForm.check_in) }} → {{ formatDate(hotelStore.searchForm.check_out) }} ({{ hotelStore.nights }} nuits)</strong>
                    </div>
                    <div class="ribbon-item ribbon-price">
                      <span class="ribbon-label">Total séjour :</span>
                      <div class="recap-price-badge">
                        <strong class="ribbon-price-val">{{ formatPrice(currentPrice) }}</strong>
                        <span class="currency-tag">DZD</span>
                      </div>
                    </div>
                  </div>

                  <!-- Modal Body -->
                  <div class="passenger-modal-body">
                    <div class="passengers-form-body">
                      <!-- ── GUEST CHECKOUT OR AUTH BANNER ── -->
                      <div v-if="!authStore.isLoggedIn" class="guest-checkout-banner">
                        <div class="guest-banner-hdr">
                          <div class="guest-badge-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z"/>
                            </svg>
                          </div>
                          <div class="guest-banner-text">
                            <div class="guest-banner-title">
                              <span>Réservation en Mode Invité</span>
                              <span class="guest-quick-tag">Sans connexion requise</span>
                            </div>
                            <p class="guest-banner-sub">
                              Renseignez vos coordonnées directes ci-dessous. Le bon d'échange officiel (voucher) et le reçu vous seront envoyés par e-mail et SMS dès confirmation.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div v-else class="auth-user-pill">
                        <span class="auth-dot"></span>
                        <span class="auth-text">Connecté en tant que : <strong>{{ authStore.User?.name || 'Client' }}</strong> ({{ authStore.User?.email }})</span>
                        <span v-if="authStore.isBusiness" class="b2b-flag">Compte Agence B2B</span>
                      </div>

                      <!-- ── CHAMBERS & PASSENGERS LIST ── -->
                      <div class="chambers-container">
                        <div
                          v-for="(room, rIdx) in roomsList"
                          :key="rIdx"
                          class="chamber-card"
                        >
                          <!-- Chamber Header -->
                          <div class="chamber-card-header">
                            <div class="chamber-header-left">
                              <div class="chamber-icon-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5">
                                  <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
                                  <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.432z" />
                                </svg>
                              </div>
                              <div>
                                <h3 class="chamber-title">Chambre {{ rIdx + 1 }}</h3>
                                <p class="chamber-subtitle">
                                  {{ room.room_label || selectedAgreement?.room_type || 'Chambre Standard' }} • {{ room.pax.length }} voyageur{{ room.pax.length > 1 ? 's' : '' }}
                                </p>
                              </div>
                            </div>
                            <div class="chamber-header-right">
                              <span class="chamber-badge">Chambre {{ rIdx + 1 }} / {{ roomsList.length }}</span>
                            </div>
                          </div>

                          <!-- Passengers in this Chamber -->
                          <div class="chamber-pax-list">
                            <div
                              v-for="(pax, pIdx) in room.pax"
                              :key="pIdx"
                              class="pax-card-box chamber-inner-pax"
                            >
                              <div class="pax-head-row">
                                <span class="pax-role-badge" :class="pax.type === 'adult' ? 'adult-role' : 'child-role'">
                                  {{ pax.type === 'adult' ? 'Voyageur Adulte' : 'Enfant' }} {{ pIdx + 1 }}
                                </span>
                                <span v-if="rIdx === 0 && pIdx === 0" class="lead-flag">
                                  <svg class="lead-flag-svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path fill-rule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clip-rule="evenodd" />
                                  </svg>
                                  Responsable de la réservation (Titulaire principal)
                                </span>
                                <span v-if="pax.type === 'child'" class="child-age-flag">{{ pax.age }} ans</span>
                              </div>

                              <div class="pax-inputs-grid">
                                <div class="input-item col-title">
                                  <label :for="`title-${rIdx}-${pIdx}`" class="input-lbl">Titre <span class="req">*</span></label>
                                  <select :id="`title-${rIdx}-${pIdx}`" v-model="pax.title" class="form-select-ctrl">
                                    <option value="MR">M. (MR)</option>
                                    <option value="MS">Mme (MS)</option>
                                    <option value="MRS">Mme (MRS)</option>
                                    <option value="MISS">Mlle (MISS)</option>
                                  </select>
                                </div>

                                <div class="input-item col-name">
                                  <label :for="`first-name-${rIdx}-${pIdx}`" class="input-lbl">Prénom <span class="req">*</span></label>
                                  <input
                                    :id="`first-name-${rIdx}-${pIdx}`"
                                    v-model="pax.name"
                                    type="text"
                                    class="form-input-ctrl uppercase"
                                    placeholder="Ex: MOHAMED"
                                  />
                                </div>

                                <div class="input-item col-surname">
                                  <label :for="`last-name-${rIdx}-${pIdx}`" class="input-lbl">Nom de famille <span class="req">*</span></label>
                                  <input
                                    :id="`last-name-${rIdx}-${pIdx}`"
                                    v-model="pax.surname"
                                    type="text"
                                    class="form-input-ctrl uppercase"
                                    placeholder="Ex: BENALI"
                                  />
                                </div>

                                <!-- Child Age input (mandatory for child pax) -->
                                <div v-if="pax.type === 'child'" class="input-item col-age">
                                  <label :for="`child-age-${rIdx}-${pIdx}`" class="input-lbl">Âge de l'enfant <span class="req">*</span></label>
                                  <select :id="`child-age-${rIdx}-${pIdx}`" v-model.number="pax.age" class="form-select-ctrl">
                                    <option v-for="a in 18" :key="a - 1" :value="a - 1">{{ a - 1 }} ans</option>
                                  </select>
                                </div>
                              </div>

                              <!-- Email & Phone for global lead pax (Chambre 1, Voyageur 1) placed cleanly at the bottom -->
                              <div v-if="rIdx === 0 && pIdx === 0" class="lead-contact-grid">
                                <div class="input-item col-email">
                                  <label for="lead-email" class="input-lbl">Email de confirmation &amp; Voucher <span class="req">*</span></label>
                                  <input
                                    id="lead-email"
                                    v-model="pax.email"
                                    type="email"
                                    class="form-input-ctrl"
                                    placeholder="client@email.com"
                                  />
                                </div>

                                <div class="input-item col-phone">
                                  <label for="lead-phone" class="input-lbl">Téléphone de contact (SMS / Appel) <span class="req">*</span></label>
                                  <input
                                    id="lead-phone"
                                    v-model="pax.phone"
                                    type="tel"
                                    class="form-input-ctrl"
                                    placeholder="+213 550 00 00 00"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- Special Remarks -->
                      <div class="remarks-box">
                        <label class="remarks-heading">Demandes spéciales &amp; Préférences (Optionnel)</label>
                        <div class="remarks-chips-grid">
                          <label v-for="r in remarksList" :key="r.code" class="remark-pill-checkbox">
                            <input type="checkbox" :value="r.code" v-model="selectedRemarks" class="custom-check" />
                            <span>{{ r.label }}</span>
                          </label>
                        </div>
                      </div>

                      <!-- ── TROVESEEK PRODUCTION MEDIA ATTRIBUTION (SURVEY + CODE) ── -->
                      <CommonTroveSeekAttributionFields />

                      <!-- ── MODE DE PAIEMENT SÉCURISÉ ── -->
                      <div class="payment-method-section">
                        <div class="section-subheading-row">
                          <svg class="section-subheading-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M2.5 4A1.5 1.5 0 001 5.5V6h18v-.5A1.5 1.5 0 0017.5 4h-15zM19 8.5H1v6A1.5 1.5 0 002.5 16h15a1.5 1.5 0 001.5-1.5v-6zM3 13.25a.75.75 0 01.75-.75h3.5a.75.75 0 010 1.5h-3.5a.75.75 0 01-.75-.75z" clip-rule="evenodd" />
                          </svg>
                          <span class="section-subheading-title">Mode de Règlement &amp; Confirmation</span>
                        </div>

                        <div class="payment-options-grid">
                          <!-- OPTION 1: Carte CIB / EDAHABIA -->
                          <label
                            v-if="showSatimPayment"
                            class="pay-method-card"
                            :class="{ active: selectedPaymentMethod === 'cib' }"
                          >
                            <input
                              type="radio"
                              value="cib"
                              v-model="selectedPaymentMethod"
                              name="hotel_payment_choice"
                              class="pay-radio"
                            />
                            <div class="pay-method-content">
                              <div class="pay-method-top">
                                <div class="pay-badges-row flex items-center gap-2">
                                  <img
                                    src="/images/payment/cib-edahabia-official.png"
                                    alt="Carte CIB / EDAHABIA"
                                    class="h-8 w-auto object-contain bg-white keep-white-bg px-1.5 py-0.5 border border-slate-200"
                                  />
                                  <span class="pay-title">Carte CIB / EDAHABIA</span>
                                </div>
                              </div>
                              <p class="pay-desc">
                                Règlement électronique sécurisé par carte CIB ou Edahabia via la plateforme officielle <strong>SATIM (3D-Secure OTP)</strong>. Votre bon d'échange (Voucher) et votre réservation sont <strong>confirmés instantanément</strong>.
                              </p>
                            </div>
                          </label>

                          <!-- OPTION 3: B2B Agency Wallet / Admin Unlimited Credit (Instant NET deduction) -->
                          <label
                            v-if="canPayWithWallet"
                            class="pay-method-card"
                            :class="{
                              active: selectedPaymentMethod === 'wallet',
                              'wallet-insufficient': !isWalletSufficient
                            }"
                          >
                            <input
                              type="radio"
                              value="wallet"
                              v-model="selectedPaymentMethod"
                              name="hotel_payment_choice"
                              class="pay-radio"
                            />
                            <div class="pay-method-content">
                              <div class="pay-method-top">
                                <div class="pay-badges-row">
                                  <span class="pay-badge-wallet">
                                    <svg class="pay-badge-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                      <path fill-rule="evenodd" d="M2.5 4A1.5 1.5 0 001 5.5v9A1.5 1.5 0 002.5 16h15a1.5 1.5 0 001.5-1.5v-9A1.5 1.5 0 0017.5 4h-15zm10.5 4a1.5 1.5 0 011.5 1.5v1a1.5 1.5 0 01-1.5 1.5h-2A1.5 1.5 0 019.5 10.5v-1A1.5 1.5 0 0111 8h2z" clip-rule="evenodd" />
                                    </svg>
                                    {{ authStore.isAdmin ? 'Compte Administrateur' : ((authStore.isBusiness && b2bCreditAvailable > 0 && b2bPrepaidAvailable <= 0) ? 'Ligne de Crédit Agence' : 'Solde & Crédit Agence') }}
                                  </span>
                                  <span
                                    class="pay-brand-tag"
                                    :class="isWalletSufficient ? 'tag-green' : 'tag-warn'"
                                  >
                                    {{ authStore.isAdmin ? 'Crédit Illimité' : `${formatPrice(userWalletBalance)} DZD` }}
                                  </span>
                                </div>
                                <span class="pay-title">
                                  {{ authStore.isAdmin
                                      ? 'Réservation Directe Admin (Crédit Illimité)'
                                      : ((authStore.isBusiness && b2bCreditAvailable > 0 && b2bPrepaidAvailable <= 0)
                                          ? 'Paiement par Crédit Agence B2B'
                                          : 'Débit Direct du Portefeuille / Crédit Agence B2B') }}
                                </span>
                              </div>
                              <p class="pay-desc">
                                Confirmation instantanée de votre réservation hôtelière.
                                <span v-if="authStore.isAdmin">
                                  Tarif Administrateur Net : <strong>{{ formatPrice(b2bPayablePrice) }} DZD</strong> (Crédit illimité, confirmation immédiate).
                                </span>
                                <span v-else-if="authStore.isBusiness && b2bPayablePrice < currentPrice">
                                  Tarif B2B Net appliqué : <strong>{{ formatPrice(b2bPayablePrice) }} DZD</strong> (votre marge : {{ formatPrice(currentPrice - b2bPayablePrice) }} DZD).
                                </span>
                              </p>

                              <!-- Live Wallet Balance Status -->
                              <div v-if="authStore.isAdmin" class="wallet-success-msg">
                                <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-emerald-600 shrink-0 inline mr-1" />
                                <span>Privilège Administrateur : Crédit illimité actif. La réservation sera immédiatement confirmée.</span>
                              </div>
                              <div v-else-if="!isWalletSufficient" class="wallet-warning-msg">
                                <UIcon name="i-heroicons-exclamation-triangle" class="w-4 h-4 text-amber-600 shrink-0 inline mr-1" />
                                <span>Solde &amp; Crédit autorisés insuffisants ({{ formatPrice(userWalletBalance) }} DZD disponible sur {{ formatPrice(requiredWalletAmount) }} DZD requis). Veuillez recharger votre compte ou contacter l'administration.</span>
                              </div>
                              <div v-else class="wallet-success-msg">
                                <span v-if="b2bCreditAvailable > 0 && b2bPrepaidAvailable <= 0">
                                  <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-emerald-600 shrink-0 inline mr-1" />
                                  <span>Ligne de crédit autorisée suffisante ({{ formatPrice(b2bCreditAvailable) }} DZD). La réservation sera immédiatement confirmée et inscrite sur votre compte.</span>
                                </span>
                                <span v-else>
                                  <UIcon name="i-heroicons-check-circle" class="w-4 h-4 text-emerald-600 shrink-0 inline mr-1" />
                                  <span>Solde / Crédit disponible suffisant ({{ formatPrice(userWalletBalance) }} DZD disponible pour {{ formatPrice(requiredWalletAmount) }} DZD requis). Confirmation instantanée.</span>
                                </span>
                              </div>
                            </div>
                          </label>
                        </div>
                      </div>

                      <!-- Booking Error Banner -->
                      <div v-if="hotelStore.bookingError" class="booking-fail-banner">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="err-ico"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                        <span>{{ hotelStore.bookingError }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- Modal Footer Actions -->
                  <div class="passenger-modal-footer">
                    <button
                      type="button"
                      class="modal-cancel-btn"
                      @click="showBookingForm = false"
                    >
                      Annuler
                    </button>

                    <button
                      id="final-booking-confirm-btn"
                      type="button"
                      class="final-booking-btn"
                      :class="{ loading: hotelStore.loadingBooking, disabled: !paxFormValid }"
                      :disabled="!paxFormValid || hotelStore.loadingBooking"
                      @click="submitBookingOrder"
                    >
                      <span v-if="hotelStore.loadingBooking" class="btn-spinner"></span>
                      <span class="btn-txt">
                        <template v-if="hotelStore.loadingBooking">
                          TRAITEMENT EN COURS...
                        </template>
                        <template v-else-if="selectedPaymentMethod === 'wallet'">
                          {{ authStore.isAdmin
                              ? `CONFIRMER LA RÉSERVATION ADMIN (${formatPrice(requiredWalletAmount)} DZD - CRÉDIT ILLIMITÉ)`
                              : ((authStore.isBusiness && b2bCreditAvailable > 0 && b2bPrepaidAvailable <= 0)
                                  ? `CONFIRMER AVEC LE CRÉDIT AGENCE (${formatPrice(requiredWalletAmount)} DZD)`
                                  : `CONFIRMER ET DÉBITER LE PORTEFEUILLE (${formatPrice(requiredWalletAmount)} DZD)`) }}
                        </template>
                        <template v-else>
                          PAYER ET CONFIRMER ({{ formatPrice(currentPrice) }} DZD)
                        </template>
                      </span>
                    </button>
                  </div>

                </div>
              </div>
            </Transition>
          </Teleport>

          <!-- ── Booking Confirmation Success ──────────────────────── -->
          <section v-if="hotelStore.bookingConfirmation" class="section-card success-card" id="booking-confirmed-card">
            <div class="success-icon-wrap">
              <UIcon name="i-heroicons-check-badge" class="w-12 h-12 text-emerald-500" />
            </div>
            <h2 class="success-title">Réservation Confirmée avec Succès !</h2>
            <p class="success-sub">Votre réservation d'hôtel a été validée par notre centrale de réservation.</p>

            <div class="reference-code-box">
              <span class="ref-title">RÉFÉRENCE OFFICIELLE DE RÉSERVATION</span>
              <span class="ref-code">{{ hotelStore.bookingConfirmation.booking_reference || hotelStore.bookingConfirmation.reference }}</span>
            </div>

            <div class="success-actions">
              <button class="orders-btn" @click="navigateTo('/client/orders?tab=hotels')">
                Accéder à mes réservations &amp; Vouchers
              </button>
            </div>
          </section>

        </main>

        <!-- ════════════ RIGHT STICKY SIDEBAR ════════════ -->
        <aside id="hotel-summary-card" class="hotel-sidebar-col">
          <div class="sticky-summary-card">
            <div class="summary-head">
              <span class="summary-title">Récapitulatif du Séjour</span>
            </div>

            <div class="summary-hotel-mini">
              <img
                :src="activePhoto"
                :alt="hotel.hotel_name"
                class="mini-hotel-thumb"
                @error="onImageError"
              />
              <div class="mini-hotel-details">
                <h4 class="mini-hotel-name">{{ hotel.hotel_name }}</h4>
                <div v-if="hotel.stars > 0" class="mini-stars">
                  <UIcon v-for="s in hotel.stars" :key="s" name="i-heroicons-star-20-solid" class="w-3.5 h-3.5 text-amber-400 inline" />
                </div>
                <span v-else-if="hotel.classification_label" class="mini-classification-tag">
                  {{ hotel.classification_label }}
                </span>
                <span class="mini-city">{{ hotel.hotel_city }}<template v-if="hotel.distance_label"> · {{ hotel.distance_label }}</template></span>
              </div>
            </div>

            <!-- ── DISPONIBILITÉ & PRIX CONFIRMÉS ── -->
            <div v-if="!loadingOffersAndImages && selectedAgreement" class="sb-verified-card">
              <div class="sb-verified-header">
                <div class="sb-check-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div class="sb-verified-titles">
                  <h4 class="sb-verified-title">Disponibilité &amp; Prix Confirmés</h4>
                  <p class="sb-verified-sub">Tarif et conditions vérifiés en temps réel</p>
                </div>
              </div>

              <div class="sb-avail-banner">
                <span class="sb-green-check">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" style="width:14px;height:14px;"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd" /></svg>
                </span>

                <span class="sb-avail-text">
                  Chambre disponible immédiatement à la réservation au tarif de <strong>{{ formatPrice(currentPrice) }} DZD</strong>.
                </span>
              </div>

              <div class="sb-cancellation-block">
                <div class="sb-cancel-title-row">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="sb-cancel-ico">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clip-rule="evenodd"/>
                  </svg>
                  <span class="sb-cancel-label">Politique d'annulation</span>
                </div>
                <p v-if="selectedAgreement?.is_fully_refundable === true && cancellationDeadlineFormatted" class="sb-cancel-desc">
                  Annulation sans frais garantie jusqu'au : <strong>{{ cancellationDeadlineFormatted }}</strong> (heure d'Algérie). Au-delà de cette date, les pénalités contractuelles de l'hôtelier s'appliquent.
                </p>
                <p v-else class="sb-cancel-desc">
                  Tarif non-remboursable. En cas d'annulation ou de non-présentation, la totalité du séjour sera retenue.
                </p>
              </div>
            </div>

            <!-- Loading indicator in sidebar while fetching live prices -->
            <div v-else-if="loadingOffersAndImages" class="sb-verified-card sb-loading-card">
              <div class="sb-verified-header">
                <span class="btn-spinner"></span>
                <div class="sb-verified-titles">
                  <h4 class="sb-verified-title">Vérification en direct...</h4>
                  <p class="sb-verified-sub">Recherche des meilleurs tarifs en cours...</p>
                </div>
              </div>
            </div>

            <div class="summary-key-values">
              <div class="kv-row">
                <span class="kv-lbl">Dates de séjour</span>
                <span class="kv-val">{{ formatDate(hotelStore.searchForm.check_in) }} → {{ formatDate(hotelStore.searchForm.check_out) }}</span>
              </div>
              <div class="kv-row">
                <span class="kv-lbl">Durée</span>
                <span class="kv-val">{{ hotelStore.nights }} nuit(s)</span>
              </div>
              <div class="kv-row">
                <span class="kv-lbl">Voyageurs</span>
                <span class="kv-val">{{ hotelStore.searchForm.adults || 2 }} Adulte(s) <span v-if="hotelStore.searchForm.children">, {{ hotelStore.searchForm.children }} enfant(s)</span></span>
              </div>
              <div v-if="hotelStore.searchForm.rooms > 1" class="kv-row">
                <span class="kv-lbl">Chambres</span>
                <span class="kv-val">{{ hotelStore.searchForm.rooms }} chambre(s)</span>
              </div>
              <div class="kv-row">
                <span class="kv-lbl">Offre sélectionnée</span>
                <span class="kv-val highlight-val">{{ selectedAgreement?.room_type || (loadingOffersAndImages ? 'Recherche en cours...' : 'Aucune sélection') }}</span>
              </div>
              <div class="kv-row" v-if="selectedAgreement">
                <span class="kv-lbl">Régime repas</span>
                <span class="kv-val">{{ roomBasisLabel(selectedAgreement?.room_basis || hotel.room_basis_code) }}</span>
              </div>
            </div>

            <!-- Price Breakdown -->
            <div class="summary-price-box">
              <div class="price-row-total">
                <span class="total-lbl">Prix Total</span>
                <div class="total-figures" v-if="loadingOffersAndImages">
                  <span class="total-loading-txt">Calcul en cours...</span>
                </div>
                <div class="total-figures" v-else-if="currentPrice > 0">
                  <span class="total-amt">{{ formatPrice(currentPrice) }}</span>
                  <span class="total-cur">DZD</span>
                </div>
                <div class="total-figures" v-else>
                  <span class="total-amt">—</span>
                </div>
              </div>
              <span class="taxes-notice">Paiement sécurisé · Confirmation officielle</span>
            </div>

            <!-- Primary Action Button -->
            <div class="summary-cta-wrap">
              <div v-if="evaluation && evaluation.is_available === false" class="sb-unavail-alert" style="background:#fee2e2;color:#991b1b;padding:10px 14px;border-radius:8px;font-size:12px;margin-bottom:10px;line-height:1.4;">
                <UIcon name="i-heroicons-exclamation-triangle" class="w-4 h-4 text-red-600 shrink-0 inline mr-1" />
                <span>Cette chambre n'est plus disponible ou n'accepte pas la combinaison voyageurs demandée (enfants / lits d'appoint). Veuillez choisir une autre offre ci-contre.</span>
              </div>
              <button
                v-if="!hotelStore.bookingConfirmation"
                id="sidebar-book-btn"
                type="button"
                class="sidebar-action-gold-btn"
                :class="{ loading: hotelStore.loadingEvaluation || loadingOffersAndImages }"
                :disabled="loadingOffersAndImages || !selectedAgreement || hotelStore.loadingEvaluation || (evaluation && evaluation.is_available === false)"
                @click="openPassengerForm"
              >
                <span v-if="hotelStore.loadingEvaluation || loadingOffersAndImages" class="btn-spinner"></span>
                <span v-if="loadingOffersAndImages">CHARGEMENT DES OFFRES...</span>
                <span v-else-if="hotelStore.loadingEvaluation">VÉRIFICATION EN COURS...</span>
                <span v-else-if="evaluation && evaluation.is_available === false">OFFRE NON DISPONIBLE</span>
                <span v-else-if="!selectedAgreement">AUCUNE CHAMBRE DISPONIBLE</span>
                <span v-else>SAISIR LES COORDONNÉES DES VOYAGEURS</span>
              </button>
            </div>

            <div class="security-trust-badge">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="lock-svg"><path fill-rule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clip-rule="evenodd"/></svg>
              <span>Voucher officiel et confirmation garantie par Bouazize Travel</span>
            </div>

          </div>
        </aside>

      </div><!-- /hotel-content-grid -->

      <!-- ════════════ MOBILE STICKY BOOKING BAR (PHONE VIEW) ════════════ -->
      <div v-if="hotel && !hotelStore.bookingConfirmation" class="mobile-sticky-booking-bar">
        <div class="mobile-bar-info">
          <span class="mobile-bar-sub">Total séjour · {{ hotelStore.nights }} nuits</span>
          <div class="mobile-bar-price-row">
            <span class="mobile-bar-price-amt">{{ loadingOffersAndImages ? '...' : (currentPrice > 0 ? formatPrice(currentPrice) : '—') }}</span>
            <span v-if="!loadingOffersAndImages && currentPrice > 0" class="mobile-bar-price-cur">DZD</span>
          </div>
          <span class="mobile-bar-room truncate">{{ selectedAgreement?.room_type || (loadingOffersAndImages ? 'Chargement...' : 'Aucune sélection') }}</span>
        </div>

        <div class="mobile-bar-actions">
          <button
            type="button"
            class="mobile-recap-toggle-btn"
            @click="scrollToSummary"
            title="Consulter le récapitulatif complet"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-3.5 h-3.5"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clip-rule="evenodd"/></svg>
            <span>Détails</span>
          </button>

          <button
            id="mobile-book-btn"
            type="button"
            class="mobile-bar-cta-btn"
            :class="{ loading: hotelStore.loadingEvaluation || loadingOffersAndImages }"
            :disabled="loadingOffersAndImages || !selectedAgreement || hotelStore.loadingEvaluation"
            @click="openPassengerForm"
          >
            <span v-if="hotelStore.loadingEvaluation || loadingOffersAndImages" class="btn-spinner"></span>
            <template v-if="loadingOffersAndImages">
              <span>CHARGEMENT...</span>
            </template>
            <template v-else-if="!selectedAgreement">
              <span>INDISPONIBLE</span>
            </template>
            <template v-else>
              <span class="cta-label-full">SAISIR COORDONNÉES</span>
              <span class="cta-label-short">RÉSERVER</span>
            </template>
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useHotelStore } from '~/stores/hotel';
import { useAuthStore } from '~/stores/auth';
import { fetchHotelDetails } from '~/services/hotel';
import { useDark } from '@vueuse/core';
import { resolveHotelImage, resolveHotelGallery, onHotelImageError } from '~/composables/useHotelImages';
import { useTroveSeekAttribution } from '~/composables/useTroveSeekAttribution';

const route      = useRoute();
const router     = useRouter();
const hotelStore = useHotelStore();
const authStore  = useAuthStore();
const isDark     = useDark();
const { mediaCode: tsMediaCode, surveyAnswer: tsSurveyAnswer } = useTroveSeekAttribution();

const { onlinePaymentEnabled: showSatimPayment, isSandboxMode, loadPaymentConfig } = usePaymentConfig();
const selectedPaymentMethod = ref(authStore.isAdmin ? 'wallet' : 'cib'); // 'cib' | 'wallet'
const guestInfo             = ref({ name: '', email: '', phone: '' });

// Number of rooms requested (from URL query, store, or default 1)
const roomsCount = computed(() => {
  return Math.max(1, Number(route.query.rooms || hotelStore.searchForm.rooms || 1));
});

// Real-time B2B wallet balance & credit limits from authenticated user model
const userWalletBalance = computed(() => {
  const u = authStore.User;
  if (!u) return 0;
  if (authStore.isAdmin) return 999999999;
  if (u.balance?.available !== undefined && u.balance?.available !== null) {
    return Math.max(0, Number(u.balance.available));
  }
  if (u.available_balance !== undefined && u.available_balance !== null) {
    return Math.max(0, Number(u.available_balance));
  }
  if (u.balance?.balance !== undefined && u.balance?.balance !== null) {
    return Math.max(0, Number(u.balance.balance));
  }
  if (u.account_balance !== undefined && u.account_balance !== null && typeof u.account_balance !== 'object') {
    return Math.max(0, Number(u.account_balance));
  }
  return 0;
});

const b2bCreditAvailable = computed(() => {
  const u = authStore.User;
  if (!u) return 0;
  return Math.max(0, Number(u.balance?.credit_available ?? u.balance?.unpaid_amount ?? 0));
});

const b2bPrepaidAvailable = computed(() => {
  const u = authStore.User;
  if (!u) return 0;
  return Math.max(0, Number(u.balance?.prepaid_available ?? u.balance?.remaining_amount ?? 0));
});

const b2bPayablePrice = computed(() => {
  if (loadingOffersAndImages.value) return 0;
  if (authStore.isBusiness || authStore.isAdmin) {
    if (evaluation.value?.net_price_dzd) {
      return Number(evaluation.value.net_price_dzd);
    }
    if (selectedAgreement.value?.net_price_dzd) {
      return Number(selectedAgreement.value.net_price_dzd);
    }
    if (selectedAgreement.value?.admin_price_dzd) {
      return Number(selectedAgreement.value.admin_price_dzd);
    }
  }
  return currentPrice.value;
});

const requiredWalletAmount = computed(() => {
  return (authStore.isBusiness || authStore.isAdmin)
    ? b2bPayablePrice.value
    : currentPrice.value;
});

const isWalletSufficient = computed(() => {
  if (authStore.isAdmin) return true;
  return userWalletBalance.value >= requiredWalletAmount.value && requiredWalletAmount.value > 0;
});

const canPayWithWallet = computed(() => {
  return authStore.isLoggedIn && (
    authStore.isBusiness ||
    authStore.isAdmin ||
    userWalletBalance.value > 0
  );
});

// ── Sticky Header & Subbar Heights (for dynamic scroll-pinning) ──────
const siteHeaderHeight = ref(76);
const topNavWrapperRef = ref(null);
const topNavHeight     = ref(52);

const updateStickyHeights = () => {
  if (typeof window === 'undefined') return;
  const siteHdr = document.getElementById('site-global-header') || document.querySelector('header.sticky') || document.querySelector('header');
  if (siteHdr) {
    siteHeaderHeight.value = siteHdr.offsetHeight || 76;
  }
  if (topNavWrapperRef.value) {
    topNavHeight.value = topNavWrapperRef.value.offsetHeight || 52;
  }
};

// ── State ──────────────────────────────────────────────────────────────
const loadingHotel          = ref(true);
const loadingOffersAndImages = ref(true);
const hotel                 = ref(null);
const selectedAgreement     = ref(null);
const netVisible = ref({});
const toggleNet = (id) => { netVisible.value = { ...netVisible.value, [id]: !netVisible.value[id] }; };
const evaluation        = ref(null);
const showBookingForm   = ref(false);
const offersFilter      = ref('all'); // 'all', 'breakfast', 'half_board', 'full_board', 'room_only', 'refundable'
const offersSortOrder   = ref('price_asc');
const viewFilter        = ref('all'); // 'all', 'kaaba_haram', 'kaaba', 'haram'
const selectedMealPlan  = ref('all'); // 'all', 'RO', 'RB', 'RD', 'FB', 'AI'

const KAABA_REGEX = /(kaaba|kabaa|kaba|الكعبة)/i;
const HARAM_REGEX = /(haram|al[\s-]?haram|el[\s-]?haram|الحرم)/i;

function isKaabaView(agreement) {
  const t = `${agreement?.room_type || ''} ${agreement?.name || ''} ${agreement?.room_basis_name || ''}`;
  return KAABA_REGEX.test(t);
}

function isHaramView(agreement) {
  const t = `${agreement?.room_type || ''} ${agreement?.name || ''} ${agreement?.room_basis_name || ''}`;
  return HARAM_REGEX.test(t);
}

function isKaabaOrHaram(agreement) {
  return isKaabaView(agreement) || isHaramView(agreement);
}

const kaabaHaramRoomsCount = computed(() => {
  return availableAgreements.value.filter(a => isKaabaOrHaram(a)).length;
});

const isSaudiHotel = computed(() => {
  const city = (hotel.value?.hotel_city || hotel.value?.city || '').toLowerCase();
  const country = (hotel.value?.country || hotel.value?.hotel_country || '').toLowerCase();
  const name = (hotel.value?.hotel_name || hotel.value?.name || '').toLowerCase();
  return (
    country.includes('saudi') ||
    country.includes('arabie') ||
    country === 'sa' ||
    city.includes('makkah') ||
    city.includes('mecca') ||
    city.includes('madinah') ||
    city.includes('medina') ||
    city.includes('jeddah') ||
    city.includes('riyadh') ||
    name.includes('makkah') ||
    name.includes('madinah') ||
    kaabaHaramRoomsCount.value > 0
  );
});

function toggleViewFilter(val) {
  if (viewFilter.value === val) {
    viewFilter.value = 'all';
  } else {
    viewFilter.value = val;
  }
}

function toggleMealFilter(val) {
  if (selectedMealPlan.value === val) {
    selectedMealPlan.value = 'all';
  } else {
    selectedMealPlan.value = val;
  }
  // Preserve active 'refundable' filter so meal plan + free cancellation combine cleanly
  if (offersFilter.value !== 'refundable') {
    offersFilter.value = 'all';
  }
}

const availabilityFilter = ref('all'); // 'all' | 'immediate' | 'on_request'
const specialOffersOnly  = ref(false);
const offerDetailsModalAgreement = ref(null);

function isSpecialAgreement(a) {
  if (!a) return false;
  return Boolean(a.is_special_offer || a.special || Number(a.discount_percent || 0) > 0 || (Array.isArray(a.promo_remarks) && a.promo_remarks.length > 0));
}

function hasOfferDetails(a) {
  if (!a) return false;
  return isSpecialAgreement(a)
    || Boolean(a.city_tax_summary)
    || (Array.isArray(a.promo_remarks) && a.promo_remarks.length > 0)
    || (Array.isArray(a.remarks) && a.remarks.length > 0);
}

function openOfferDetailsModal(agreement) {
  offerDetailsModalAgreement.value = agreement;
}

function closeOfferDetailsModal() {
  offerDetailsModalAgreement.value = null;
}

const specialOffersRoomsCount = computed(() => {
  return availableAgreements.value.filter(a => isSpecialAgreement(a)).length;
});

const immediateRoomsCount = computed(() => {
  return availableAgreements.value.filter(a => a.is_available !== false && !a.is_on_request).length;
});

const onRequestRoomsCount = computed(() => {
  return availableAgreements.value.filter(a => a.is_on_request || a.available === false).length;
});

function toggleAvailabilityFilter(val) {
  if (availabilityFilter.value === val) {
    availabilityFilter.value = 'all';
  } else {
    availabilityFilter.value = val;
  }
}

function resetOffersFilters() {
  offersFilter.value = 'all';
  viewFilter.value = 'all';
  selectedMealPlan.value = 'all';
  availabilityFilter.value = 'all';
  specialOffersOnly.value = false;
}
const activePhoto       = ref('');
const hotelPhotos       = ref([]);
const roomsList         = ref([]);
const paxList           = computed(() => roomsList.value.flatMap(r => r.pax));
const selectedRemarks   = ref([]);

const starFallbackPhotos = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
  '/images/services/hotels.jpg',
];

const remarksList = [
  { code: 'NSR', label: 'Chambre non-fumeur' },
  { code: 'BK',  label: 'Grand lit double (King size)' },
  { code: 'BQ',  label: 'Lit double (Queen size)' },
  { code: 'RA',  label: 'Chambres adjacentes / proches' },
  { code: 'RH',  label: 'Étage élevé' },
  { code: 'RL',  label: 'Étage inférieur' },
  { code: 'HM',  label: 'Voyage de noces' },
];

function getDefaultCheckIn() {
  const d = new Date();
  d.setDate(d.getDate() + 10);
  return d.toISOString().split('T')[0];
}

function getDefaultCheckOut() {
  const d = new Date();
  d.setDate(d.getDate() + 12);
  return d.toISOString().split('T')[0];
}

// ── Lifecycle ──────────────────────────────────────────────────────────
onMounted(async () => {
  loadPaymentConfig();
  if (authStore.isLoggedIn) {
    authStore.refreshUser().catch(() => {});
  }
  const hotelId = String(route.params.id);

  // 1. Instant Cache Hydration: Check Store, SessionStorage, LocalStorage
  let cached = null;
  if (hotelStore.selectedHotel && String(hotelStore.selectedHotel.hotel_code) === hotelId) {
    cached = hotelStore.selectedHotel;
  } else if (hotelStore.searchResults?.hotels?.length) {
    cached = hotelStore.searchResults.hotels.find(h => String(h.hotel_code) === hotelId);
  }
  if (!cached && typeof sessionStorage !== 'undefined') {
    try {
      const raw = sessionStorage.getItem('current_hotel_' + hotelId);
      if (raw) cached = JSON.parse(raw);
    } catch {}
  }
  if (!cached && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem('current_hotel_' + hotelId);
      if (raw) cached = JSON.parse(raw);
    } catch {}
  }

  if (cached) {
    // Use cached data only for static info (photos, name, stars, etc.).
    // Clear stale agreements immediately — they reflect a different search context
    // (wrong room count, dates, etc.). Fresh offers will be fetched below.
    const cachedForDisplay = { ...cached, agreements: [] };
    hotel.value = cachedForDisplay;
    hotelStore.selectedHotel = cachedForDisplay;
    initPhotos(cachedForDisplay);
    // Do NOT call initAgreement here — it would show fake/stale prices
    loadingHotel.value = false;
  }

  // 2. Resolve search criteria — ALWAYS prefer URL query params first (they are set by
  //    results.vue when navigating), then fall back to store, then defaults.
  const checkIn  = route.query.check_in  || hotelStore.searchForm.check_in  || getDefaultCheckIn();
  const checkOut = route.query.check_out || hotelStore.searchForm.check_out || getDefaultCheckOut();
  const adults   = Number(route.query.adults   || hotelStore.searchForm.adults   || 2);
  const children = Number(route.query.children || hotelStore.searchForm.children || 0);
  const rooms    = Number(route.query.rooms    || hotelStore.searchForm.rooms    || 1);
  const sessId   = String(route.query.session  || hotelStore.searchResults.session_id || cached?.session_id || '');

  let childrenAges = [];
  if (route.query.children_ages) {
    childrenAges = String(route.query.children_ages).split(',').map(Number).filter(n => !isNaN(n));
  } else if (Array.isArray(hotelStore.searchForm.children_ages) && hotelStore.searchForm.children_ages.length) {
    childrenAges = [...hotelStore.searchForm.children_ages];
  }

  // Resolve multi-room occupancy configuration (URL query -> sessionStorage -> store -> synthesized)
  let resolvedRoomsConfig = [];
  if (route.query.rooms_config) {
    try {
      const parsed = typeof route.query.rooms_config === 'string'
        ? JSON.parse(route.query.rooms_config)
        : route.query.rooms_config;
      if (Array.isArray(parsed) && parsed.length > 0) {
        resolvedRoomsConfig = parsed;
      }
    } catch {}
  }
  if (!resolvedRoomsConfig.length && typeof sessionStorage !== 'undefined') {
    try {
      const rawRc = sessionStorage.getItem('hotel_rooms_config');
      if (rawRc) {
        const parsed = JSON.parse(rawRc);
        if (Array.isArray(parsed) && parsed.length === rooms) {
          resolvedRoomsConfig = parsed;
        }
      }
    } catch {}
  }
  if (!resolvedRoomsConfig.length && Array.isArray(hotelStore.searchForm.rooms_config) && hotelStore.searchForm.rooms_config.length === rooms) {
    resolvedRoomsConfig = hotelStore.searchForm.rooms_config;
  }
  resolvedRoomsConfig = resolvedRoomsConfig.slice(0, 5).map(r => {
    const rAd = Math.max(1, Number(r.adults) || 1);
    const rCh = Math.max(0, Number(r.children) || 0);
    const rawA = Array.isArray(r.children_ages) ? r.children_ages : (Array.isArray(r.childrenAges) ? r.childrenAges : []);
    return {
      adults: rAd,
      children: rCh,
      children_ages: rawA.slice(0, rCh).map(Number),
      type: rAd === 2 && (r.type === 'twn' || r.type === 'any') ? r.type : 'dbl',
      berceau: Boolean(r.berceau || r.has_cot),
    };
  });

  // Sync resolved values back into the store so the summary sidebar shows correct info
  hotelStore.searchForm.check_in  = checkIn;
  hotelStore.searchForm.check_out = checkOut;
  hotelStore.searchForm.adults    = resolvedRoomsConfig.length ? resolvedRoomsConfig.reduce((s, r) => s + r.adults, 0) : adults;
  hotelStore.searchForm.children  = resolvedRoomsConfig.length ? resolvedRoomsConfig.reduce((s, r) => s + r.children, 0) : children;
  hotelStore.searchForm.children_ages = resolvedRoomsConfig.length ? resolvedRoomsConfig.flatMap(r => r.children_ages) : childrenAges;
  hotelStore.searchForm.rooms     = resolvedRoomsConfig.length || rooms;
  if (resolvedRoomsConfig.length) {
    hotelStore.searchForm.rooms_config = resolvedRoomsConfig;
  }

  // 3. Fetch full hotel static details AND live room agreements
  //    Pass rooms_config, destination_code, and room_type to query exact per-room occupancy & distance
  loadingOffersAndImages.value = true;
  try {
    const res = await fetchHotelDetails(hotelId, {
      destination_code: route.query.destination_code || hotelStore.searchForm.destination_code || cached?.hotel_city || '',
      room_type: route.query.room_type || hotelStore.searchForm.room_type || resolvedRoomsConfig[0]?.type || 'dbl',
      check_in: checkIn,
      check_out: checkOut,
      adults: hotelStore.searchForm.adults,
      children: hotelStore.searchForm.children,
      children_ages: hotelStore.searchForm.children_ages,
      rooms: hotelStore.searchForm.rooms,
      rooms_config: resolvedRoomsConfig,
      nationality: route.query.nationality || hotelStore.searchForm.nationality || 'DZ',
      session_id: sessId,
    });
    const details = res?.data;
    if (details) {
      const rawMergedAgreements = details.agreements?.length
        ? details.agreements
        : (hotel.value?.agreements?.length ? hotel.value.agreements : []);
      const mergedAgreements = sortAgreementsPriceAsc(rawMergedAgreements);
      const liveCheapestAg = mergedAgreements[0] || null;
      const liveLowestPrice = liveCheapestAg
        ? Number(liveCheapestAg.final_price_dzd || liveCheapestAg.raw_price || 0)
        : Number(details.lowest_price_dzd || hotel.value?.lowest_price_dzd || 0);

      const resolvedStars = (details.stars !== undefined && details.stars !== null)
        ? Number(details.stars)
        : (hotel.value?.stars !== undefined && hotel.value?.stars !== null ? Number(hotel.value.stars) : 0);

      hotel.value = {
        hotel_code: details.hotel_id || hotelId,
        hotel_name: details.name || hotel.value?.hotel_name || ('Hôtel ' + hotelId),
        address: details.address || hotel.value?.address || '',
        hotel_city: details.city || hotel.value?.hotel_city || '',
        stars: resolvedStars,
        classification: details.classification || hotel.value?.classification || null,
        classification_label: details.classification_label || hotel.value?.classification_label || null,
        location_code: details.location_code || hotel.value?.location_code || null,
        location_name: details.location_name || hotel.value?.location_name || null,
        zone: details.zone || hotel.value?.zone || null,
        zone_name: details.zone_name || hotel.value?.zone_name || null,
        latitude: details.latitude ?? hotel.value?.latitude ?? null,
        longitude: details.longitude ?? hotel.value?.longitude ?? null,
        distance_to_center_km: details.distance_to_center_km ?? hotel.value?.distance_to_center_km ?? null,
        distance_label: details.distance_label || hotel.value?.distance_label || null,
        distances: details.distances || hotel.value?.distances || {},
        description: details.description || hotel.value?.description || '',
        pictures: details.pictures?.length ? details.pictures : (hotel.value?.pictures || []),
        agreements: mergedAgreements,
        room_code: liveCheapestAg?.agreement_id || hotel.value?.room_code || '',
        room_type: liveCheapestAg?.room_type || hotel.value?.room_type || '',
        room_basis_code: liveCheapestAg?.room_basis_code || liveCheapestAg?.room_basis || hotel.value?.room_basis_code || '',
        meal_basis_code: liveCheapestAg?.meal_basis_code || liveCheapestAg?.meal_basis || hotel.value?.meal_basis_code || '',
        session_id: details.session_id || sessId || hotel.value?.session_id,
        lowest_price_dzd: liveLowestPrice,
        final_price_dzd: liveLowestPrice,
      };

      hotelStore.selectedHotel = hotel.value;
      hotelStore.syncHotelLivePrice(hotelId, {
        ...details,
        agreements: mergedAgreements,
        lowest_price_dzd: liveLowestPrice,
      });
      try {
        sessionStorage.setItem('current_hotel_' + hotelId, JSON.stringify(hotel.value));
      } catch {}

      initPhotos(hotel.value);
      initAgreement(hotel.value);
      if (selectedAgreement.value) {
        evaluateCurrentOffer();
      }
    }
  } catch (err) {
    console.warn('Could not load live hotel offers:', err);
  } finally {
    loadingOffersAndImages.value = false;
  }

  // 4. Ensure photos are initialized even if network failed
  if (hotel.value) {
    initPhotos(hotel.value);
  } else {
    // Fallback minimal hotel
    hotel.value = {
      hotel_code: hotelId,
      hotel_name: 'Hôtel ' + hotelId,
      address: '',
      hotel_city: '',
      stars: 3,
      agreements: [],
      lowest_price_dzd: 0,
    };
    initPhotos(hotel.value);
  }

  buildPassengers();
  loadingHotel.value = false;

  nextTick(() => {
    updateStickyHeights();
  });
  setTimeout(updateStickyHeights, 60);
  window.addEventListener('resize', updateStickyHeights);

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      updateStickyHeights();
    });
    if (topNavWrapperRef.value) {
      resizeObserver.observe(topNavWrapperRef.value);
    }
    const siteHdr = document.getElementById('site-global-header') || document.querySelector('header');
    if (siteHdr) {
      resizeObserver.observe(siteHdr);
    }
  }

  const handleKeydown = (e) => {
    if (e.key === 'Escape') {
      if (offerDetailsModalAgreement.value) {
        offerDetailsModalAgreement.value = null;
      } else if (showBookingForm.value) {
        showBookingForm.value = false;
      }
    }
  };
  window.addEventListener('keydown', handleKeydown);
  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
    window.removeEventListener('resize', updateStickyHeights);
    if (resizeObserver) resizeObserver.disconnect();
  });
});

function initPhotos(h) {
  hotelPhotos.value = resolveHotelGallery(h);
  activePhoto.value = hotelPhotos.value[0] || resolveHotelImage(h);
}

function sortAgreementsPriceAsc(agreements) {
  if (!Array.isArray(agreements)) return [];
  return [...agreements].sort((a, b) => {
    const pA = Number(a?.final_price_dzd || a?.raw_price || 0);
    const pB = Number(b?.final_price_dzd || b?.raw_price || 0);
    if (pA !== pB) return pA - pB;
    const immA = (a?.is_available !== false && !a?.is_on_request) ? 1 : 0;
    const immB = (b?.is_available !== false && !b?.is_on_request) ? 1 : 0;
    if (immB !== immA) return immB - immA;
    const refA = a?.is_fully_refundable ? 1 : 0;
    const refB = b?.is_fully_refundable ? 1 : 0;
    if (refB !== refA) return refB - refA;
    return String(a?.room_type || '').localeCompare(String(b?.room_type || ''));
  });
}

function initAgreement(h) {
  if (h?.agreements?.length) {
    const reqRoom = route.query.room;
    // Always sort ascending by price (lowest to highest) with deterministic tie-breakers
    const sorted = sortAgreementsPriceAsc(h.agreements);
    const cheapest = sorted[0];
    const cheapestPrice = Number(cheapest?.final_price_dzd || cheapest?.raw_price || 0);
    // Only honor reqRoom from URL if it matches the cheapest live price (within 1 DZD);
    // never auto-select a more expensive offer when a cheaper live offer is available!
    const match = reqRoom ? sorted.find(a => a.agreement_id === reqRoom) : null;
    const matchPrice = match ? Number(match.final_price_dzd || match.raw_price || 0) : Infinity;
    const chosen = (match && matchPrice > 0 && matchPrice <= cheapestPrice + 1) ? match : cheapest;
    selectedAgreement.value = chosen;
    hotelStore.selectedRoom = chosen;
    if (chosen) {
      syncRoomTypesFromAgreement(chosen);
    }
  } else {
    selectedAgreement.value = null;
  }
}

// ── Computed ───────────────────────────────────────────────────────────
const availableAgreements = computed(() => {
  return hotel.value?.agreements?.length ? hotel.value.agreements : [];
});

const filteredAgreements = computed(() => {
  let list = [...availableAgreements.value];

  // 1. Kaaba & Haram View Filter
  if (viewFilter.value === 'kaaba_haram') {
    list = list.filter(a => isKaabaOrHaram(a));
  } else if (viewFilter.value === 'kaaba') {
    list = list.filter(a => isKaabaView(a));
  } else if (viewFilter.value === 'haram') {
    list = list.filter(a => isHaramView(a));
  }

  // 1b. Availability Filter (Immediate vs On Request / Sur Demande)
  if (availabilityFilter.value === 'immediate') {
    list = list.filter(a => a.is_available !== false && !a.is_on_request);
  } else if (availabilityFilter.value === 'on_request') {
    list = list.filter(a => a.is_on_request || a.available === false);
  }

  // 1c. Special Offers Filter
  if (specialOffersOnly.value) {
    list = list.filter(a => isSpecialAgreement(a));
  }

  const RO_CODES = ['RO', 'S', 'DYU'];
  const BB_CODES = ['RB', 'BB', 'BKCO', 'AMB', 'ALG', 'BKVP', 'PB', 'SON'];
  const HB_CODES = ['RD', 'RL', 'D', 'HB', 'GC', 'HBD', 'HBLD', 'HBLDS', 'HBLSM', 'HBH', 'HBS', 'HBPR', 'HBP', 'HBB', 'HBSP', 'HC', 'HV', 'HFF', 'GGG', 'BEN', 'BBG', 'LLL', 'TTTT', 'ABC', 'MZS', 'LD', 'LDSD', 'IFT', 'SAH', 'STD', 'DXD', 'DNN', 'LNC', 'SLC', 'DLL'];
  const FB_CODES = ['FB', 'RRR', 'FBB', 'FBH', 'FBS', 'FBPR', 'FBP', 'NDR', 'DD'];
  const AI_CODES = ['AI', 'ALL', 'SAI', 'AIS', 'UAI', 'UAIS', 'AIPL', 'GAI', 'UAL', 'PLLL', 'SAIV', 'DALL', 'GA', 'PA', 'CG', 'XL', 'GB', 'IP'];

  // 2. Régime de repas (Meal plan) Filter according to hotel room_basis codes
  if (selectedMealPlan.value && selectedMealPlan.value !== 'all') {
    const target = selectedMealPlan.value.toUpperCase();
    list = list.filter((a) => {
      const rb = (a.room_basis || a.room_basis_code || '').toUpperCase();
      const mb = (a.meal_basis || a.meal_basis_code || '').toUpperCase();
      const rbn = (a.room_basis_name || '').toLowerCase();
      const mn = (a.meal_basis_name || '').toLowerCase();
      const rt = (a.room_type || '').toLowerCase();

      if (target === 'RO') {
        if (RO_CODES.includes(rb)) return true;
        if (!rb && (mb === 'X' || mn.includes('seule') || mn.includes('sans petit') || rt.includes('room only'))) return true;
        return rbn.includes('chambre seule') || rt.includes('room only');
      }
      if (target === 'RB') {
        if (BB_CODES.includes(rb)) return true;
        if (rb && (HB_CODES.includes(rb) || FB_CODES.includes(rb) || AI_CODES.includes(rb) || RO_CODES.includes(rb))) return false;
        if (!rb && mb && mb !== 'X') return true;
        return rbn.includes('petit-déjeuner') || rbn.includes('breakfast') || rt.includes('breakfast');
      }
      if (target === 'RD') {
        if (HB_CODES.includes(rb)) return true;
        return rbn.includes('demi-pension') || rbn.includes('half board') || rt.includes('half board') || rt.includes('demi-pension');
      }
      if (target === 'FB') {
        if (FB_CODES.includes(rb)) return true;
        return rbn.includes('pension complète') || rbn.includes('full board') || rt.includes('full board') || rt.includes('pension complète');
      }
      if (target === 'AI') {
        if (AI_CODES.includes(rb)) return true;
        return rbn.includes('tout compris') || rbn.includes('all inclusive') || rbn.includes('all-inclusive') || rt.includes('all inclusive') || rt.includes('tout compris');
      }
      return rb === target || mb === target;
    });
  }

  // 3. Quick Offers Filter (Pills)
  if (offersFilter.value === 'breakfast') {
    list = list.filter(a => {
      const rb = (a.room_basis || '').toUpperCase();
      const mb = (a.meal_basis || '').toUpperCase();
      const rt = (a.room_type || '').toLowerCase();
      return BB_CODES.includes(rb) || (!rb && mb && mb !== 'X') || rt.includes('breakfast') || rt.includes('petit-déjeuner');
    });
  } else if (offersFilter.value === 'half_board') {
    list = list.filter(a => {
      const rb = (a.room_basis || '').toUpperCase();
      const rt = (a.room_type || '').toLowerCase();
      return HB_CODES.includes(rb) || rt.includes('half board') || rt.includes('demi-pension');
    });
  } else if (offersFilter.value === 'full_board') {
    list = list.filter(a => {
      const rb = (a.room_basis || '').toUpperCase();
      const rt = (a.room_type || '').toLowerCase();
      return FB_CODES.includes(rb) || rt.includes('full board') || rt.includes('pension complète');
    });
  } else if (offersFilter.value === 'room_only') {
    list = list.filter(a => {
      const rb = (a.room_basis || '').toUpperCase();
      const mb = (a.meal_basis || '').toUpperCase();
      const rt = (a.room_type || '').toLowerCase();
      return RO_CODES.includes(rb) || (!rb && mb === 'X') || rt.includes('room only');
    });
  } else if (offersFilter.value === 'refundable') {
    list = list.filter(a => a.is_fully_refundable);
  }

  // 4. Sorting: Default 'price_asc' (exact same comparator as initAgreement so #1 card is always auto-selected)
  if (offersSortOrder.value === 'price_asc') {
    list = sortAgreementsPriceAsc(list);
  } else if (offersSortOrder.value === 'price_desc') {
    list.sort((a, b) => {
      const pA = Number(a.final_price_dzd || a.raw_price || 0);
      const pB = Number(b.final_price_dzd || b.raw_price || 0);
      return pB - pA;
    });
  } else if (offersSortOrder.value === 'special_first') {
    list.sort((a, b) => {
      const sa = isSpecialAgreement(a) ? 1 : 0;
      const sb = isSpecialAgreement(b) ? 1 : 0;
      if (sb !== sa) return sb - sa;
      const da = Number(a.discount_percent || 0);
      const db = Number(b.discount_percent || 0);
      if (db !== da) return db - da;
      return Number(a.final_price_dzd || a.raw_price || 0) - Number(b.final_price_dzd || b.raw_price || 0);
    });
  } else if (offersSortOrder.value === 'name_asc') {
    list.sort((a, b) => (a.room_type || '').localeCompare(b.room_type || ''));
  }

  return list;
});

const currentPrice = computed(() => {
  if (loadingOffersAndImages.value) return 0;
  return evaluation.value?.price ||
         selectedAgreement.value?.final_price_dzd ||
         selectedAgreement.value?.raw_price || 0;
});

const cancellationDeadlineFormatted = computed(() => {
  const raw = evaluation.value?.cancellation_deadline || selectedAgreement.value?.deadline || null;
  if (!raw) return null;
  if (selectedAgreement.value?.deadline_display && !evaluation.value?.cancellation_deadline) {
    return selectedAgreement.value.deadline_display;
  }
  const d = new Date(raw);
  if (isNaN(d.getTime())) return String(raw);
  return d.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
});

const paxFormValid = computed(() => {
  if (!roomsList.value.length) return false;
  for (let r = 0; r < roomsList.value.length; r++) {
    const room = roomsList.value[r];
    if (!room.pax || !room.pax.length) return false;
    for (let p = 0; p < room.pax.length; p++) {
      const pax = room.pax[p];
      if (!pax.name?.trim() || !pax.surname?.trim() || !pax.title) return false;
      // Global lead pax (Chambre 1, Voyageur 1) must provide email and phone
      if (r === 0 && p === 0) {
        if (!pax.email?.trim() || !pax.phone?.trim()) return false;
      }
      if (pax.type === 'child' && (pax.age === undefined || pax.age === null || pax.age === '' || isNaN(pax.age))) {
        return false;
      }
    }
  }

  // If agency wallet selected, ensure available balance covers payable price
  if (selectedPaymentMethod.value === 'wallet') {
    if (!isWalletSufficient.value) {
      return false;
    }
  }

  return true;
});

// ── Methods ────────────────────────────────────────────────────────────
function goBack() {
  if (typeof window !== 'undefined' && window.history.length > 1) {
    router.back();
  } else {
    navigateTo('/services/hotels/results');
  }
}

function expandAgreementBreakdown(ag) {
  if (!Array.isArray(ag?.rooms_breakdown) || !ag.rooms_breakdown.length) return null;
  const expanded = [];
  for (const item of ag.rooms_breakdown) {
    const req = Math.max(1, Number(item.required) || 1);
    for (let i = 0; i < req; i++) {
      expanded.push({
        adults: Math.max(1, Number(item.adults) || 2),
        children: Math.max(0, Number(item.children) || 0),
        children_ages: Array.isArray(item.children_ages) ? item.children_ages.map(Number) : [],
        room_type: item.type || 'dbl',
        label: item.label || 'Standard',
        has_cot: Boolean(item.has_cot),
      });
    }
  }
  return expanded.length ? expanded : null;
}

function resolveNsTypeForRoom(adultsCnt, prefType) {
  if (adultsCnt === 1) return prefType === 'tsu' ? 'tsu' : 'sgl';
  if (adultsCnt === 2) return prefType === 'twn' ? 'twn' : (prefType === 'fam' ? 'fam' : 'dbl');
  if (adultsCnt === 3) return prefType === 'fam' ? 'fam' : 'trp';
  if (adultsCnt === 4) return prefType === 'fam' ? 'fam' : 'qud';
  return 'str';
}

function formatNsRoomLabel(nsType, adultsCnt, childrenCnt, hasCot) {
  const names = { sgl: 'Simple', tsu: 'Twin usage simple', twn: 'Twin', dbl: 'Double', trp: 'Triple', qud: 'Quadruple', fam: 'Familiale', str: 'Standard' };
  const base = names[nsType] || 'Standard';
  const parts = [`${adultsCnt} ${adultsCnt > 1 ? 'Adultes' : 'Adulte'}`];
  if (childrenCnt > 0) parts.push(`${childrenCnt} ${childrenCnt > 1 ? 'Enfants' : 'Enfant'}`);
  if (hasCot) parts.push('1 Berceau');
  return `${base} [${parts.join(' + ')}]`;
}

function syncRoomTypesFromAgreement(ag) {
  const expanded = expandAgreementBreakdown(ag);
  if (!expanded || !roomsList.value.length || expanded.length !== roomsList.value.length) return;
  for (let r = 0; r < roomsList.value.length; r++) {
    const spec = expanded[r];
    roomsList.value[r].room_type = spec.room_type;
    roomsList.value[r].room_label = formatNsRoomLabel(spec.room_type, spec.adults, spec.children, spec.has_cot);
    for (const p of roomsList.value[r].pax || []) {
      p.room_type = spec.room_type;
      p.has_cot = spec.has_cot;
    }
  }
}

function buildPassengers() {
  roomsList.value = [];
  const expandedFromAg = expandAgreementBreakdown(selectedAgreement.value);

  let savedRooms = null;
  if (Array.isArray(hotelStore.searchForm.rooms_config) && hotelStore.searchForm.rooms_config.length > 0) {
    savedRooms = hotelStore.searchForm.rooms_config;
  } else if (typeof sessionStorage !== 'undefined') {
    try {
      const raw = sessionStorage.getItem('hotel_rooms_config');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          savedRooms = parsed;
        }
      }
    } catch {}
  }

  const effectiveSource = expandedFromAg || savedRooms;
  const totalRooms = effectiveSource ? effectiveSource.length : roomsCount.value;
  const adults = Math.max(1, Number(route.query.adults || hotelStore.searchForm.adults || 2));
  const children = Math.max(0, Number(route.query.children || hotelStore.searchForm.children || 0));

  const leadName = authStore.User?.name ? authStore.User.name.split(' ')[0] : (guestInfo.value.name ? guestInfo.value.name.split(' ')[0] : '');
  const leadSurname = authStore.User?.name ? authStore.User.name.split(' ').slice(1).join(' ') : (guestInfo.value.name ? guestInfo.value.name.split(' ').slice(1).join(' ') : '');
  const leadEmail = authStore.User?.email || guestInfo.value.email || '';
  const leadPhone = authStore.User?.phone || guestInfo.value.phone || '';

  const baseAdultsPerRoom = Math.floor(adults / totalRooms);
  const extraAdults = adults % totalRooms;
  const baseChildrenPerRoom = Math.floor(children / totalRooms);
  const extraChildren = children % totalRooms;
  let childIdxCounter = 0;

  for (let r = 0; r < totalRooms; r++) {
    const srcRoom = effectiveSource ? (effectiveSource[r] || {}) : null;
    const roomAdultsCount = srcRoom
      ? Math.max(1, Number(srcRoom.adults || 1))
      : Math.max(1, baseAdultsPerRoom + (r < extraAdults ? 1 : 0));

    const roomChildrenCount = srcRoom
      ? Math.max(0, Number(srcRoom.children || 0))
      : (baseChildrenPerRoom + (r < extraChildren ? 1 : 0));

    const srcAges = srcRoom
      ? (Array.isArray(srcRoom.children_ages) ? srcRoom.children_ages : (Array.isArray(srcRoom.childrenAges) ? srcRoom.childrenAges : []))
      : [];

    const nsRoomType = srcRoom?.room_type || resolveNsTypeForRoom(roomAdultsCount, srcRoom?.type || 'dbl');
    const roomHasCot = Boolean(srcRoom?.has_cot || srcRoom?.berceau) && ['dbl', 'twn', 'trp'].includes(nsRoomType);

    const roomPax = [];
    for (let a = 0; a < roomAdultsCount; a++) {
      const isLead = (r === 0 && a === 0);
      roomPax.push({
        room_index: r,
        room_number: r + 1,
        room_type: nsRoomType,
        has_cot: roomHasCot,
        type: 'adult',
        title: 'MR',
        name: isLead ? leadName : '',
        surname: isLead ? leadSurname : '',
        email: isLead ? leadEmail : undefined,
        phone: isLead ? leadPhone : undefined,
      });
    }

    for (let c = 0; c < roomChildrenCount; c++) {
      const childAge = srcRoom
        ? (srcAges[c] ?? 5)
        : (hotelStore.searchForm.children_ages?.[childIdxCounter] ?? 5);
      childIdxCounter++;
      roomPax.push({
        room_index: r,
        room_number: r + 1,
        room_type: nsRoomType,
        has_cot: roomHasCot,
        type: 'child',
        title: 'MR',
        name: '',
        surname: '',
        age: Number(childAge),
      });
    }

    roomsList.value.push({
      room_number: r + 1,
      room_type: nsRoomType,
      room_label: formatNsRoomLabel(nsRoomType, roomAdultsCount, roomChildrenCount, roomHasCot),
      pax: roomPax,
    });
  }

  // Pre-select payment method based on user wallet capability and balance
  if (authStore.isAdmin || (canPayWithWallet.value && isWalletSufficient.value)) {
    selectedPaymentMethod.value = 'wallet';
  } else {
    selectedPaymentMethod.value = 'baridimob';
  }
}

function addPaxToRoom() {
  // Fixed chamber capacity per booking reservation
}

function removePaxFromRoom() {
  // Fixed chamber capacity per booking reservation
}

function scrollToSummary() {
  if (typeof document !== 'undefined') {
    const el = document.getElementById('hotel-summary-card') || document.querySelector('.sticky-summary-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

function chooseAgreement(ag) {
  if (selectedAgreement.value?.agreement_id === ag.agreement_id) {
    openPassengerForm();
    return;
  }
  selectedAgreement.value = ag;
  hotelStore.selectedRoom = ag;
  syncRoomTypesFromAgreement(ag);
  evaluation.value = null;
  evaluateCurrentOffer();

  if (typeof window !== 'undefined' && window.innerWidth <= 900) {
    nextTick(() => {
      scrollToSummary();
    });
  }
}

async function openPassengerForm() {
  if (evaluation.value && evaluation.value.is_available === false) {
    return;
  }
  if (!evaluation.value && hotel.value) {
    await evaluateCurrentOffer();
    if (evaluation.value && evaluation.value.is_available === false) {
      return;
    }
  }
  // Always fetch fresh balance from API before opening modal for B2B users
  if (authStore.isLoggedIn) {
    try {
      await authStore.refreshUser();
    } catch (_) {}
  }
  if (!roomsList.value || !roomsList.value.length) {
    buildPassengers();
  } else if (authStore.isAdmin || (canPayWithWallet.value && isWalletSufficient.value)) {
    selectedPaymentMethod.value = 'wallet';
  }
  showBookingForm.value = true;
}

watch(showBookingForm, (val) => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = val ? 'hidden' : '';
  }
});

async function evaluateCurrentOffer() {
  if (!hotel.value) return;
  const res = await hotelStore.evaluateRoom(hotel.value, selectedAgreement.value || hotel.value);
  evaluation.value = res;
}

async function submitBookingOrder() {
  if (hotelStore.loadingBooking) return;
  if (!paxFormValid.value) return;
  if (evaluation.value && evaluation.value.is_available === false) return;
  hotelStore.selectedRoom = selectedAgreement.value;
  if (evaluation.value?.search_number && hotelStore.selectedRoom) {
    hotelStore.selectedRoom.search_number = evaluation.value.search_number;
  }

  const allPax = paxList.value;
  const leadPax = allPax[0] || {};
  const fullGuestName = (guestInfo.value.name?.trim())
    || (`${leadPax.name || ''} ${leadPax.surname || ''}`.trim())
    || (authStore.User?.name || 'Client Invité');
  const fullGuestEmail = (guestInfo.value.email?.trim())
    || (leadPax.email?.trim())
    || (authStore.User?.email || '');
  const fullGuestPhone = (guestInfo.value.phone?.trim())
    || (leadPax.phone?.trim())
    || (authStore.User?.phone || '');

  const isAgOnRequest = Boolean(
    selectedAgreement.value?.is_on_request ||
    selectedAgreement.value?.available === false ||
    evaluation.value?.is_on_request ||
    evaluation.value?.available === false
  );

  const bookingPayload = {
    rooms: roomsCount.value,
    remarks: selectedRemarks.value,
    payment_method: selectedPaymentMethod.value,
    guest_name: fullGuestName,
    guest_email: fullGuestEmail,
    guest_phone: fullGuestPhone,
    is_on_request: isAgOnRequest,
    attribution_code: tsMediaCode.value || undefined,
    attribution_survey: tsSurveyAnswer.value || undefined,
  };

  const res = await hotelStore.bookRoom(allPax, bookingPayload);

  if (res) {
    showBookingForm.value = false;

    // Payment redirection flow (SATIM CIB / EDAHABIA or BaridiMob / CCP)
    if (res.payment_redirect || res.requires_payment) {
      const targetMethod = selectedPaymentMethod.value === 'baridimob' ? 'ccp' : 'cib';
      const redirectUrl = res.payment_redirect
        ? `${res.payment_redirect}&method=${targetMethod}`
        : `/payment/confirm?order_id=${res.order_id}&type=hotel&method=${targetMethod}${res.payment_token ? '&payment_token=' + encodeURIComponent(res.payment_token) : ''}`;

      navigateTo(redirectUrl);
    } else {
      // Immediate confirmation (Wallet or pre-authorized)
      nextTick(() => {
        const el = document.getElementById('booking-confirmed-card');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }
}

function onImageError(e) {
  onHotelImageError(e, hotel.value?.stars || 3);
}

function onThumbError(e, failedPhotoUrl) {
  if (failedPhotoUrl && hotelPhotos.value.length > 1) {
    hotelPhotos.value = hotelPhotos.value.filter(url => url !== failedPhotoUrl);
    if (activePhoto.value === failedPhotoUrl) {
      activePhoto.value = hotelPhotos.value[0] || '/images/services/hotels.jpg';
    }
    return;
  }
  onHotelImageError(e, hotel.value?.stars || 3);
}

function formatPrice(val) {
  return new Intl.NumberFormat('fr-FR').format(Math.round(val ?? 0));
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function roomBasisLabel(code) {
  const c = String(code || '').trim().toUpperCase();
  const map = {
    RO: 'Chambre seule', S: 'Hébergement seul (Kitchenette)', DYU: 'Séjour en journée',
    RB: 'Hébergement et Petit-déjeuner', BB: 'Hébergement et Petit-déjeuner', BKCO: 'Petit-déjeuner ECO', AMB: 'Petit-déjeuner buffet américain', ALG: 'Petit-déjeuner Deluxe', BKVP: 'Petit-déjeuner VIP', PB: 'Hébergement et Brunch', SON: 'Sahour inclus',
    RD: 'Demi-Pension', HB: 'Demi-Pension', D: 'Petit-déjeuner et dîner inclus', RL: 'Hébergement et Déjeuner', GC: 'Hébergement et Déjeuner',
    HBD: 'Demi-pension - Dîner inclus', HBLD: 'Demi-pension - Déjeuner ou dîner', HBLDS: 'Demi-pension - Déjeuner ou dîner (menu fixe)', HBLSM: 'Demi-pension - Déjeuner inclus (menu fixe)',
    HBH: 'Demi-Pension - Formule Hôtel', HBS: 'Demi-Pension - Formule Standard', HBPR: 'Demi-Pension - Formule Premium', HBP: 'Demi-Pension - Formule Plus', HBB: 'Demi-Pension (Boissons incluses)', HBSP: 'Demi-Pension & SPA', HC: 'Demi-Pension ECO', HV: 'Demi-Pension VIP', HFF: 'Demi-Pension Standard (Déjeuner)', GGG: 'Demi-Pension Standard (Dîner)', BEN: 'Demi-Pension Deluxe (Dîner)', BBG: 'Demi-Pension Deluxe (Déjeuner)', LLL: 'Demi-Pension - Déjeuner (Sans boissons)', TTTT: 'Demi-Pension - Dîner (Sans boissons)', ABC: 'Demi-Pension (Dine Around)', MZS: 'Demi-Pension + Tout compris Soft', LD: 'Déjeuner et Dîner', LDSD: 'Déjeuner ou Dîner (Boisson soft)', IFT: 'Iftar inclus', SAH: 'Sahour et Iftar', STD: 'Dîner standard', DXD: 'Dîner de luxe', DNN: 'Dîner inclus', LNC: 'Déjeuner inclus', SLC: 'Déjeuner standard', DLL: 'Déjeuner de luxe',
    FB: 'Pension Complète', RRR: 'Pension Complète Standard', FBB: 'Pension Complète (Boissons incluses)', FBH: 'Pension Complète - Formule Hôtel', FBS: 'Pension Complète - Formule Standard', FBPR: 'Pension Complète - Formule Premium', FBP: 'Pension Complète - Formule Plus', NDR: 'Pension Complète Deluxe', DD: 'Pension Complète (Sans boissons)',
    AI: 'Tout compris', ALL: 'Tout compris', SAI: 'Tout compris Soft', AIS: 'Tout compris Soft (Sans alcool)', UAI: 'Tout compris Ultra', UAIS: 'Tout compris Ultra Soft', AIPL: 'Tout compris Plus', GAI: 'Tout compris Gourmet', UAL: 'Tout compris Ultra Luxe', PLLL: 'Tout compris Platinum', SAIV: 'Tout compris Select', DALL: 'Tout compris (Dine Around)', GA: 'Tout compris Gold', PA: 'Tout compris Premium', CG: 'Tout compris Premium', XL: 'Tout compris XXL', GB: 'Tout compris Intégral', IP: 'Formule Infinity',
  };
  return map[c] || code || 'Hébergement standard';
}

function mealBasisLabel(code) {
  const c = String(code || '').trim().toUpperCase();
  const map = {
    H: 'Buffet chaud', C: 'Continental', B: 'Buffet froid', U: 'Buffet', M: 'Buffet complet', CU: 'Buffet continental',
    A: 'Américain', E: 'Anglais', J: 'Buffet anglais', Q: 'Italien', F: 'À emporter (Coffret)', K: 'À emporter',
    L: 'À la carte', Y: 'Brunch', V: 'Tout compris', X: 'Sans petit-déjeuner',
    O: 'Service d\'étage continental', Z: 'Service d\'étage américain', D: 'Cuisine autonome',
    G: 'Danois', P: 'Léger', T: 'Écossais', W: 'Gallois', I: 'Israélien', S: 'Scandinave', R: 'Irlandais',
  };
  return map[c] || code || '';
}

// ── SEO ─────────────────────────────────────────────────────────────────
useHead({
  title: () => hotel.value ? `${hotel.value.hotel_name} — Chambres & Tarifs | Bouazize Travel` : 'Détails Hôtel | Bouazize Travel',
  meta: [
    {
      name: 'description',
      content: 'Consultez les offres et réservez votre chambre d\'hôtel en ligne avec confirmation immédiate sur Bouazize Travel.',
    },
  ],
});
</script>

<style scoped>
/* ══════════════════════════════════════════════════════════════════════
   DESIGN TOKENS — THEME SUPPORT
══════════════════════════════════════════════════════════════════════ */
.hotel-detail-page {
  --dt-page-bg: #f4f6fa;
  --dt-card-bg: #ffffff;
  --dt-card-border: #e2e8f0;
  --dt-box-bg: #f8fafc;
  --dt-box-border: #e2e8f0;
  --dt-text-main: #0C1C39;
  --dt-text-sub: #64748b;
  --dt-text-label: #475569;
  --dt-input-bg: #ffffff;
  --dt-input-border: #cbd5e1;
  --dt-input-text: #0C1C39;
  --dt-gold: #E1AF5A;
  --dt-gold-hover: #C99742;
  --dt-gold-light: rgba(225, 175, 90, 0.14);
  --dt-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);

  background: var(--dt-page-bg);
  min-height: 100vh;
  font-family: "Poppins", -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: var(--dt-text-main);
  transition: background 0.25s ease, color 0.25s ease;
  overflow: visible !important;
}

.hotel-detail-page.dark-theme,
:global(html.dark) .hotel-detail-page,
:global(.dark) .hotel-detail-page {
  --dt-page-bg: #071124;
  --dt-card-bg: #0C1C39;
  --dt-card-border: #1a2f57;
  --dt-box-bg: #071124;
  --dt-box-border: #162D56;
  --dt-text-main: #ffffff;
  --dt-text-sub: #94a3b8;
  --dt-text-label: #7b8ba5;
  --dt-input-bg: #071124;
  --dt-input-border: #1a2f57;
  --dt-input-text: #ffffff;
  --dt-gold: #E1AF5A;
  --dt-gold-hover: #C99742;
  --dt-gold-light: rgba(225, 175, 90, 0.16);
  --dt-shadow: 0 15px 45px rgba(0, 0, 0, 0.5);
}

/* ══════════════════════════════════════════════════════════════════════
   GLOBAL SHARP EDGES (NO BORDER RADIUS FOR BUTTONS, INPUTS & CONTROLS)
══════════════════════════════════════════════════════════════════════ */
.hotel-detail-page button,
.hotel-detail-page input,
.hotel-detail-page select,
.hotel-detail-page textarea,
.hotel-detail-page .nav-back-btn,
.hotel-detail-page .hotel-hero-card,
.hotel-detail-page .hero-stars-badge,
.hotel-detail-page .hero-category-chip,
.hotel-detail-page .thumb-btn,
.hotel-detail-page .thumb-img,
.hotel-detail-page .chip,
.hotel-detail-page .section-card,
.hotel-detail-page .head-icon,
.hotel-detail-page .count-badge,
.hotel-detail-page .filter-pill,
.hotel-detail-page .room-offer-card,
.hotel-detail-page .board-chip,
.hotel-detail-page .select-offer-btn,
.hotel-detail-page .eval-success-banner,
.hotel-detail-page .eval-warn-banner,
.hotel-detail-page .eval-error-banner,
.hotel-detail-page .policy-notice-box,
.hotel-detail-page .pax-card-box,
.hotel-detail-page .pax-role-badge,
.hotel-detail-page .form-input-ctrl,
.hotel-detail-page .form-select-ctrl,
.hotel-detail-page .remarks-box,
.hotel-detail-page .booking-fail-banner,
.hotel-detail-page .final-booking-btn,
.hotel-detail-page .reference-code-box,
.hotel-detail-page .orders-btn,
.hotel-detail-page .sticky-summary-card,
.hotel-detail-page .mini-hotel-thumb,
.hotel-detail-page .summary-price-box,
.hotel-detail-page .sidebar-action-gold-btn,
.hotel-detail-page .sk-hero-box,
.hotel-detail-page .sk-card-line {
  border-radius: 0 !important;
}

.page-container {
  max-width: 1240px;
  margin: 0 auto;
  padding: 20px 20px 80px;
}
@media (max-width: 640px) {
  .page-container {
    padding: 12px 12px 60px;
  }
}


/* ── Sticky Top Navigation Bar ── */
.detail-sticky-nav-bar {
  position: -webkit-sticky;
  position: sticky;
  top: var(--site-header-h, 76px);
  z-index: 40;
  background: var(--dt-card-bg);
  border-bottom: 1px solid var(--dt-card-border);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
  transition: background 0.25s ease, border-color 0.25s ease;
}
.detail-nav-inner {
  max-width: 1240px;
  margin: 0 auto;
  padding: 10px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
@media (max-width: 640px) {
  .detail-nav-inner { padding: 8px 12px; gap: 8px; }
  .breadcrumb-trail { display: none; }
}

.nav-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 0;
  border: 1px solid var(--dt-card-border);
  background: var(--dt-card-bg);
  color: var(--dt-text-sub);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}
.nav-back-btn:hover {
  border-color: var(--dt-gold);
  color: var(--dt-gold);
}
.nav-arrow {
  width: 14px;
  height: 14px;
}
.breadcrumb-trail {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}
.bc-item {
  color: var(--dt-text-sub);
  cursor: pointer;
}
.bc-item:hover {
  color: var(--dt-gold);
}
.bc-sep {
  color: #475569;
}
.bc-active {
  color: var(--dt-gold);
  font-weight: 700;
}

/* ── Content Grid ── */
.hotel-content-grid {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 24px;
  align-items: start;
}
.hotel-main-col {
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-width: 0;
}

/* ── Hotel Hero Showcase ── */
.hotel-hero-card {
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-card-border);
  border-radius: 0;
  overflow: hidden;
  box-shadow: var(--dt-shadow);
}
.gallery-wrapper {
  position: relative;
  background: #000;
}
.main-image-viewport {
  position: relative;
  width: 100%;
  height: 340px;
  overflow: hidden;
}
@media (max-width: 768px) {
  .main-image-viewport { height: 260px; }
}
@media (max-width: 480px) {
  .main-image-viewport { height: 210px; }
}

.hotel-primary-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.image-gradient-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 60%);
}
.hero-stars-badge {
  position: absolute;
  top: 14px;
  left: 14px;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(6px);
  padding: 4px 10px;
  border-radius: 0;
  font-size: 14px;
  letter-spacing: 2px;
}
.star-on { color: #fbbf24; }
.star-off { color: rgba(255,255,255,0.25); }

.hero-category-chip {
  position: absolute;
  top: 14px;
  right: 14px;
  background: var(--dt-gold);
  color: #111827;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: 0;
  letter-spacing: 0.5px;
}

.gallery-thumbs-row {
  display: flex;
  gap: 8px;
  padding: 10px 14px;
  background: var(--dt-card-bg);
  border-bottom: 1px solid var(--dt-card-border);
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  flex-wrap: nowrap;
}
.thumb-btn {
  width: 72px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 0;
  overflow: hidden;
  border: 2px solid transparent;
  padding: 0;
  cursor: pointer;
  background: transparent;
  transition: all 0.15s;
}
.thumb-btn.active {
  border-color: var(--dt-gold);
}
.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hotel-info-block {
  padding: 20px 22px;
}
.hotel-heading {
  font-size: 24px;
  font-weight: 900;
  color: var(--dt-text-main);
  margin: 0 0 6px;
  line-height: 1.25;
}
.hotel-address-line {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--dt-text-sub);
  margin: 0 0 16px;
}
.pin-icon {
  width: 15px;
  height: 15px;
  color: var(--dt-gold);
  flex-shrink: 0;
}
.hotel-highlights-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.highlight-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-box-border);
  color: var(--dt-text-label);
  padding: 5px 10px;
  border-radius: 0;
}
.chip-svg {
  width: 12px;
  height: 12px;
  color: var(--dt-gold);
}

/* ── Section Cards ── */
.section-card {
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-card-border);
  border-radius: 0;
  box-shadow: var(--dt-shadow);
  padding: 20px 22px;
}
.section-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--dt-card-border);
  padding-bottom: 14px;
  flex-wrap: wrap;
  gap: 10px;
}
.head-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.head-icon {
  width: 38px;
  height: 38px;
  border-radius: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.head-icon svg {
  width: 20px;
  height: 20px;
}
.gold-icon {
  background: var(--dt-gold-light);
  color: var(--dt-gold);
}
.check-icon {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
}
.user-icon {
  background: var(--dt-gold-light);
  color: var(--dt-gold);
}
.head-title {
  font-size: 17px;
  font-weight: 800;
  color: var(--dt-text-main);
  margin: 0 0 2px;
}
.head-sub {
  font-size: 11px;
  color: var(--dt-text-sub);
  margin: 0;
}
.count-badge {
  background: var(--dt-gold);
  color: #111827;
  font-size: 11px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 0;
}
.count-loading {
  background: rgba(212, 160, 60, 0.15) !important;
  color: var(--dt-gold) !important;
  border: 1px solid rgba(212, 160, 60, 0.3);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* Photo loading chip on hero image */
.gallery-live-loading-chip {
  position: absolute;
  top: 14px;
  right: 14px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: rgba(15, 23, 42, 0.82);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: var(--dt-gold);
  border: 1px solid rgba(212, 160, 60, 0.4);
  padding: 5px 12px;
  font-size: 11px;
  font-weight: 700;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* Offers Live Loading Feedback Banner */
.offers-live-feedback-box {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, rgba(212, 160, 60, 0.08) 0%, rgba(212, 160, 60, 0.02) 100%);
  border: 1px solid rgba(212, 160, 60, 0.28);
  border-left: 4px solid var(--dt-gold);
}
.feedback-pulse-spinner {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.feedback-text-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.feedback-main-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--dt-gold);
  margin: 0;
}
.feedback-main-sub {
  font-size: 11.5px;
  color: var(--dt-text-sub);
  margin: 0;
  line-height: 1.4;
}

/* Verified Live Badge */
.offers-live-verified-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  margin-bottom: 16px;
  background: rgba(34, 197, 94, 0.08);
  border: 1px solid rgba(34, 197, 94, 0.25);
  border-left: 3px solid #22c55e;
  font-size: 11.5px;
  font-weight: 600;
  color: #22c55e;
}
.verified-check-icon {
  flex-shrink: 0;
}

.btn-spinner-md {
  width: 18px;
  height: 18px;
  border-width: 2px;
}
.btn-spinner-xs {
  width: 10px;
  height: 10px;
  border-width: 2px;
}

/* Shimmer Skeleton cards for offers */
.room-offers-skeleton-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}
.room-offer-skeleton-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px;
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-card-border);
  gap: 16px;
}
.room-offer-skeleton-card .sk-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.room-offer-skeleton-card .sk-side {
  width: 160px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

/* No Offers Empty State */
.no-offers-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px 24px;
  background: var(--dt-card-bg);
  border: 1px dashed var(--dt-card-border);
  gap: 14px;
  margin-bottom: 24px;
}
.empty-icon-circle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(212, 160, 60, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--dt-gold);
}
.empty-state-svg {
  width: 28px;
  height: 28px;
}
.empty-state-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--dt-text-main);
  margin: 0;
}
.empty-state-text {
  font-size: 13px;
  color: var(--dt-text-sub);
  max-width: 480px;
  line-height: 1.5;
  margin: 0;
}
.empty-state-actions {
  margin-top: 10px;
}
.empty-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-gold);
  color: var(--dt-gold);
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
  transition: all 0.2s ease;
}
.empty-back-btn:hover {
  background: var(--dt-gold);
  color: #0b111e;
}

/* Sidebar loading state */
.sb-loading-card {
  border-left: 4px solid var(--dt-gold);
  background: rgba(212, 160, 60, 0.05);
}
.total-loading-txt {
  font-size: 14px;
  color: var(--dt-gold);
  font-weight: 600;
  animation: pulse 1.5s infinite;
}


/* Filter & Sort bar for room offers — Executive Structured Toolbar */
.offers-filter-bar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  margin-bottom: 18px;
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-card-border);
  box-sizing: border-box;
  max-width: 100%;
  overflow: hidden;
}
.offers-filter-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.offers-filter-sub-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--dt-card-border);
  flex-wrap: wrap;
}
.meal-pills-strip {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.filter-strip-label {
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--dt-text-sub);
  margin-right: 4px;
}
.filter-pills-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.filter-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  border: 1px solid var(--dt-card-border);
  background: var(--dt-card-bg);
  color: var(--dt-text-main);
  font-size: 11.5px;
  font-weight: 600;
  padding: 0 12px;
  border-radius: 0 !important;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}
.filter-pill-meal {
  height: 29px;
  font-size: 11px;
  padding: 0 11px;
  color: var(--dt-text-sub);
}
.filter-pill:hover:not(.active) {
  border-color: var(--dt-gold);
  color: var(--dt-gold);
}
.filter-pill.active,
.filter-pill-kaaba.active,
.filter-pill-immediate.active,
.filter-pill-on-request.active {
  background: var(--dt-gold) !important;
  color: #0C1C39 !important;
  border-color: var(--dt-gold) !important;
  font-weight: 700 !important;
  box-shadow: 0 2px 8px rgba(225, 175, 90, 0.25);
}
.pill-count-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 17px;
  padding: 0 5px;
  background: rgba(148, 163, 184, 0.16);
  color: var(--dt-text-sub);
  font-size: 10px;
  font-weight: 700;
  border-radius: 0;
  margin-left: 2px;
}
.filter-pill.active .pill-count-tag,
.filter-pill-kaaba.active .pill-count-tag,
.filter-pill-immediate.active .pill-count-tag,
.filter-pill-on-request.active .pill-count-tag {
  background: rgba(12, 28, 57, 0.18);
  color: #0C1C39;
}

.filter-sub-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
}
.reset-inline-filters-btn {
  background: transparent;
  border: 1px solid rgba(225, 175, 90, 0.45);
  color: var(--dt-gold);
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  padding: 4px 10px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.reset-inline-filters-btn:hover {
  background: var(--dt-gold);
  color: #0C1C39;
}
.filtered-count-indicator {
  font-size: 11px;
  color: var(--dt-text-sub);
}
.filtered-count-indicator strong {
  color: var(--dt-gold);
  font-weight: 800;
}

/* Availability badges & pills on room cards */
.immediate-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 0;
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
  border: 1px solid rgba(16, 185, 129, 0.35);
  margin-left: 6px;
}

.on-request-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 0;
  background: rgba(245, 158, 11, 0.15);
  color: #b45309;
  border: 1px solid rgba(245, 158, 11, 0.4);
  margin-left: 6px;
}

.kaaba-view-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  background: rgba(217, 119, 6, 0.12);
  color: #b45309;
  border: 1px solid rgba(217, 119, 6, 0.35);
  border-radius: 0;
  margin-left: 8px;
}
.haram-view-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  background: rgba(5, 150, 105, 0.12);
  color: #047857;
  border: 1px solid rgba(5, 150, 105, 0.35);
  border-radius: 0;
  margin-left: 8px;
}
.dark-theme .kaaba-view-pill {
  background: rgba(217, 119, 6, 0.22);
  color: #fbbf24;
  border-color: rgba(217, 119, 6, 0.5);
}
.dark-theme .haram-view-pill {
  background: rgba(5, 150, 105, 0.22);
  color: #34d399;
  border-color: rgba(5, 150, 105, 0.5);
}

.offers-selectors-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
  max-width: 100%;
}
.offers-select-item {
  display: inline-flex;
  align-items: center;
  height: 32px;
  gap: 6px;
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-card-border);
  padding: 0 10px;
  border-radius: 0 !important;
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
}
.offers-select-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 700;
  color: var(--dt-text-sub);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  white-space: nowrap;
  flex-shrink: 0;
}
.offers-custom-select {
  border: none;
  background: transparent;
  color: var(--dt-text-main);
  font-size: 11px;
  font-weight: 700;
  padding: 2px 4px;
  outline: none;
  cursor: pointer;
  border-radius: 0 !important;
  min-width: 0;
  max-width: 100%;
  text-overflow: ellipsis;
}
.offers-custom-select option {
  background: var(--dt-card-bg);
  color: var(--dt-text-main);
}

@media (max-width: 768px) {
  .section-card {
    padding: 16px 14px;
    overflow: hidden;
  }
  .offers-filter-bar {
    padding: 12px;
    gap: 10px;
  }
  .offers-filter-top-row {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .offers-selectors-group {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    width: 100%;
    max-width: 100%;
  }
  .offers-select-item {
    display: flex;
    width: 100%;
    max-width: 100%;
    height: 38px;
    padding: 0 10px;
    justify-content: space-between;
    overflow: hidden;
  }
  .offers-select-label {
    min-width: 56px;
  }
  .offers-custom-select {
    flex: 1 1 0%;
    width: 0;
    min-width: 0;
    max-width: 100%;
    font-size: 12px;
    padding: 4px 2px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .offers-filter-sub-row {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .filter-sub-meta {
    margin-left: 0;
    width: 100%;
    justify-content: space-between;
  }
  .filter-pill {
    height: 30px;
    font-size: 11px;
    padding: 0 10px;
  }
  .room-offer-card {
    padding: 14px 12px;
  }
}

.offers-sort-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-card-border);
  padding: 4px 10px;
  border-radius: 0 !important;
}
.offers-sort-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--dt-text-sub);
  text-transform: uppercase;
  letter-spacing: 0.4px;
  white-space: nowrap;
}
.sort-icon {
  width: 13px;
  height: 13px;
  color: var(--dt-gold);
  flex-shrink: 0;
}
.offers-sort-select {
  border: none;
  background: transparent;
  color: var(--dt-text-main);
  font-size: 11px;
  font-weight: 700;
  padding: 3px 6px;
  outline: none;
  cursor: pointer;
  border-radius: 0 !important;
}
.offers-sort-select option {
  background: var(--dt-card-bg);
  color: var(--dt-text-main);
}

/* Room Offers List */
.room-offers-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.room-offer-card {
  background: var(--dt-box-bg);
  border: 1.5px solid var(--dt-box-border);
  border-radius: 0;
  padding: 16px 18px;
  transition: all 0.2s ease;
}
.room-offer-card:hover {
  border-color: var(--dt-gold);
}
.room-offer-card.selected-offer {
  border-color: var(--dt-gold);
  background: var(--dt-gold-light);
  box-shadow: 0 0 0 2px rgba(212, 160, 60, 0.2);
}

.room-card-content {
  display: grid;
  grid-template-columns: 1fr 220px;
  gap: 16px;
  align-items: center;
}
@media (max-width: 768px) {
  .room-card-content {
    grid-template-columns: 1fr;
  }
}

.room-info-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.room-type-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 8px;
}
.room-type-title h3 {
  font-size: 15px;
  font-weight: 800;
  color: var(--dt-text-main);
  margin: 0;
}
.current-selected-badge {
  background: var(--dt-gold);
  color: #111827;
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: 0;
}

.room-features-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.meta-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--dt-text-sub);
}
.meta-ico {
  width: 12px;
  height: 12px;
  color: var(--dt-gold);
}

.room-perks-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 4px;
}
.perk-item {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.perk-bullet {
  font-size: 8px;
}
.perk-green {
  color: #16a34a;
}
.perk-amber {
  color: #d97706;
}
.perk-muted {
  color: var(--dt-text-sub);
}
.meal-sub {
  font-size: 10px;
  opacity: 0.85;
}

/* Pricing & Button Right */
.room-price-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  border-left: 1px solid var(--dt-card-border);
  padding-left: 16px;
}
@media (max-width: 768px) {
  .room-price-col {
    align-items: stretch;
    border-left: none;
    padding-left: 0;
    border-top: 1px dashed var(--dt-card-border);
    padding-top: 12px;
  }
}

.pricing-display {
  text-align: right;
}
.pricing-duration {
  font-size: 10px;
  color: var(--dt-text-sub);
  display: block;
}
.pricing-figures {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 4px;
  margin: 2px 0;
}
.amount-num {
  font-size: 20px;
  font-weight: 900;
  color: var(--dt-gold);
}
.amount-curr {
  font-size: 12px;
  font-weight: 800;
  color: var(--dt-text-sub);
}
.per-night-estimate {
  font-size: 10px;
  color: var(--dt-text-sub);
  display: block;
}
.net-toggle-btn {
  margin-top: 6px;
  padding: 2px 12px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #b45309;
  background: #fef3c7;
  border: 1px solid #f59e0b;
  border-radius: 999px;
  cursor: pointer;
}
.net-toggle-btn:hover { background: #fde68a; }
.net-value { display: block; margin-top: 4px; font-size: 12px; font-weight: 700; color: #b45309; }
.taxes-included {
  font-size: 9px;
  color: #16a34a;
  display: block;
}

.select-offer-btn {
  width: 100%;
  padding: 8px 14px;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 0;
  cursor: pointer;
  border: 1px solid var(--dt-gold);
  background: var(--dt-gold);
  color: #111827;
  transition: all 0.2s;
}
.select-offer-btn:hover {
  background: var(--dt-gold-hover);
}
.select-offer-btn.btn-selected {
  background: #16a34a;
  border-color: #16a34a;
  color: white;
}
.btn-flex {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}
.check-ico {
  width: 14px;
  height: 14px;
}
.arrow-ico {
  width: 13px;
  height: 13px;
}

/* ══════════════════════════════════════════════════════════════════════
   PASSENGER MODAL (POPIN WINDOW)
══════════════════════════════════════════════════════════════════════ */
.passenger-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(10, 11, 37, 0.75);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow-y: auto;
}

.passenger-modal-container {
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-card-border);
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.45);
  width: 100%;
  max-width: 820px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  border-radius: 0 !important;
  position: relative;
  overflow: hidden;
}

.passenger-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--dt-card-border);
  background: var(--dt-box-bg);
  gap: 16px;
}

.modal-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.modal-header-icon {
  width: 36px;
  height: 36px;
  border-radius: 0 !important;
  background: rgba(212, 160, 60, 0.15);
  color: var(--dt-gold);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.modal-header-icon svg {
  width: 20px;
  height: 20px;
}

.modal-title-text {
  font-size: 16px;
  font-weight: 800;
  color: var(--dt-text-main);
  margin: 0;
  letter-spacing: 0.3px;
}

.modal-subtitle-text {
  font-size: 11px;
  color: var(--dt-text-sub);
  margin: 2px 0 0;
}

.modal-close-btn {
  width: 30px;
  height: 30px;
  min-width: 30px;
  min-height: 30px;
  max-width: 30px;
  max-height: 30px;
  border-radius: 0 !important;
  background: transparent;
  border: 1px solid var(--dt-card-border);
  color: var(--dt-text-sub);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
  padding: 0;
  box-sizing: border-box;
}

.modal-close-btn svg {
  width: 16px;
  height: 16px;
}

.modal-close-btn:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  border-color: #ef4444;
}

.dark-theme .modal-close-btn,
:global(.dark) .modal-close-btn {
  border-color: rgba(255, 255, 255, 0.15);
  color: #cbd5e1;
}
.dark-theme .modal-close-btn:hover,
:global(.dark) .modal-close-btn:hover {
  border-color: #ef4444;
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

/* Ribbon summary */
.modal-booking-recap-ribbon {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
  padding: 10px 20px;
  background: var(--dt-box-bg);
  border-bottom: 1px solid var(--dt-card-border);
  font-size: 11px;
}

.ribbon-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ribbon-label {
  color: var(--dt-text-sub);
  font-weight: 600;
  text-transform: uppercase;
  font-size: 10px;
  letter-spacing: 0.3px;
}

.ribbon-val {
  color: var(--dt-text-main);
  font-weight: 700;
}

.ribbon-price {
  margin-left: auto;
}

.recap-price-badge {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 3px 10px;
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-card-border);
  border-left: 3px solid var(--dt-gold, #d2a749);
  border-radius: 0 !important;
}

.ribbon-price-val {
  color: var(--dt-text-main);
  font-weight: 800;
  font-size: 15px;
  line-height: 1;
}

.currency-tag {
  color: var(--dt-gold, #d2a749);
  font-weight: 800;
  font-size: 11px;
}

.passenger-modal-body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.passenger-modal-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  border-top: 1px solid var(--dt-card-border);
  background: var(--dt-box-bg);
}

.modal-cancel-btn {
  padding: 10px 20px;
  background: transparent;
  border: 1px solid var(--dt-card-border);
  color: var(--dt-text-main);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  border-radius: 0 !important;
  transition: all 0.2s ease;
}

.modal-cancel-btn:hover {
  background: var(--dt-card-bg);
  border-color: var(--dt-text-sub);
}

/* Modal Transition */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active .passenger-modal-container,
.modal-fade-leave-active .passenger-modal-container {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.modal-fade-enter-from .passenger-modal-container {
  transform: scale(0.96) translateY(8px);
  opacity: 0;
}

.modal-fade-leave-to .passenger-modal-container {
  transform: scale(0.96) translateY(8px);
  opacity: 0;
}

/* ── Passenger Form & Multi-Chamber Layout ── */
.passengers-form-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chambers-container {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.chamber-card {
  background: var(--dt-card-bg);
  border: 1.5px solid var(--dt-card-border);
  border-radius: 0 !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: border-color 0.2s ease;
}

.chamber-card:hover {
  border-color: rgba(210, 167, 73, 0.45);
}

.chamber-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  background: var(--dt-box-bg);
  border-bottom: 1.5px solid var(--dt-card-border);
  gap: 12px;
}

.chamber-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chamber-icon-box {
  width: 34px;
  height: 34px;
  background: rgba(210, 167, 73, 0.12);
  border: 1px solid rgba(210, 167, 73, 0.3);
  color: var(--dt-gold, #d2a749);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.chamber-icon-box svg {
  width: 18px;
  height: 18px;
}

.chamber-title {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--dt-text-main);
  line-height: 1.2;
}

.chamber-subtitle {
  margin: 2px 0 0;
  font-size: 11px;
  color: var(--dt-text-sub);
  font-weight: 500;
}

.chamber-badge {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  padding: 3px 9px;
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-card-border);
  color: var(--dt-gold, #d2a749);
}

.chamber-pax-list {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.chamber-inner-pax {
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-box-border);
  padding: 14px 16px;
  transition: all 0.2s ease;
}

.chamber-inner-pax:hover {
  border-color: rgba(210, 167, 73, 0.35);
}

.remove-pax-btn {
  margin-left: auto;
  background: transparent;
  border: 1px solid rgba(239, 68, 68, 0.25);
  color: #ef4444;
  padding: 3px 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
}

.remove-pax-btn:hover {
  background: rgba(239, 68, 68, 0.12);
  border-color: #ef4444;
}

.add-pax-actions-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 4px;
}

.add-pax-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: transparent;
  border: 1px dashed var(--dt-gold, #d2a749);
  color: var(--dt-gold, #d2a749);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-pax-btn:hover {
  background: rgba(210, 167, 73, 0.1);
  border-style: solid;
}

.add-child-btn {
  border-color: rgba(59, 130, 246, 0.5);
  color: #3b82f6;
}

.add-child-btn:hover {
  background: rgba(59, 130, 246, 0.1);
  border-style: solid;
}

/* ── Live Wallet Feedback ── */
.wallet-warning-msg {
  margin-top: 8px;
  padding: 7px 12px;
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.3);
  color: #d97706;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
}

.wallet-success-msg {
  margin-top: 8px;
  padding: 7px 12px;
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #10b981;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
}

.tag-green {
  background: rgba(16, 185, 129, 0.15) !important;
  color: #10b981 !important;
  border-color: rgba(16, 185, 129, 0.35) !important;
}

.tag-warn {
  background: rgba(245, 158, 11, 0.15) !important;
  color: #d97706 !important;
  border-color: rgba(245, 158, 11, 0.35) !important;
}

.wallet-insufficient {
  opacity: 0.95;
}

.pax-card-box {
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-box-border);
  border-radius: 0 !important;
  padding: 16px;
}
.pax-head-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.pax-role-badge {
  font-size: 10px;
  font-weight: 800;
  padding: 2.5px 8px;
  border-radius: 0 !important;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.adult-role {
  background: var(--dt-gold-light, rgba(210, 167, 73, 0.12));
  color: var(--dt-gold, #d2a749);
  border: 1px solid rgba(210, 167, 73, 0.28);
}
.child-role {
  background: rgba(59, 130, 246, 0.12);
  color: #3b82f6;
  border: 1px solid rgba(59, 130, 246, 0.25);
}
.lead-flag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  color: var(--dt-gold, #d2a749);
  background: rgba(210, 167, 73, 0.08);
  border: 1px solid rgba(210, 167, 73, 0.25);
  padding: 2.5px 8px;
  border-radius: 0 !important;
  font-weight: 700;
  letter-spacing: 0.3px;
}
.lead-flag-svg {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
  color: var(--dt-gold, #d2a749);
}
.child-age-flag {
  font-size: 10px;
  color: var(--dt-text-sub);
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-card-border);
  padding: 2.5px 7px;
  border-radius: 0 !important;
  font-weight: 600;
}

.pax-inputs-grid {
  display: grid;
  grid-template-columns: 110px 1fr 1fr;
  gap: 12px;
}
@media (max-width: 640px) {
  .pax-inputs-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}
.lead-contact-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--dt-card-border, rgba(226, 232, 240, 0.6));
}
@media (max-width: 640px) {
  .lead-contact-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}
.col-email,
.col-phone {
  display: flex;
  flex-direction: column;
  width: 100%;
}
.input-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.input-lbl {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--dt-text-label);
  letter-spacing: 0.3px;
}
.req {
  color: #ef4444;
}
.form-input-ctrl,
.form-select-ctrl {
  height: 42px;
  padding: 8px 12px;
  font-size: 13px;
  border-radius: 0 !important;
  border: 1px solid var(--dt-input-border);
  background: var(--dt-input-bg);
  color: var(--dt-input-text);
  outline: none;
  width: 100%;
  box-sizing: border-box;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.form-input-ctrl:focus,
.form-select-ctrl:focus {
  border-color: var(--dt-gold, #d2a749) !important;
  box-shadow: 0 0 0 1px var(--dt-gold, #d2a749);
}
.uppercase {
  text-transform: uppercase;
}

.remarks-box {
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-box-border);
  padding: 12px 14px;
  border-radius: 0 !important;
}
.remarks-heading {
  font-size: 11px;
  font-weight: 700;
  color: var(--dt-text-label);
  display: block;
  margin-bottom: 8px;
}
.remarks-chips-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
@media (max-width: 640px) {
  .remarks-chips-grid {
    grid-template-columns: 1fr;
  }
}
.remark-pill-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--dt-text-main);
  cursor: pointer;
  border-radius: 0 !important;
}
.custom-check {
  accent-color: var(--dt-gold, #d2a749);
}

.booking-fail-banner {
  padding: 10px 14px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.35);
  border-radius: 0 !important;
  color: #ef4444;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.err-ico {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.booking-submit-row {
  display: flex;
  justify-content: flex-end;
}
.final-booking-btn {
  padding: 12px 28px;
  background: var(--dt-gold, #d2a749);
  color: #0A0B25;
  border: 1px solid var(--dt-gold, #d2a749);
  border-radius: 0 !important;
  font-size: 12.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}
.final-booking-btn:hover:not(:disabled) {
  background: var(--dt-gold-hover, #b8923f);
  border-color: var(--dt-gold-hover, #b8923f);
  box-shadow: 0 4px 16px rgba(210, 167, 73, 0.35);
}
.final-booking-btn.disabled,
.final-booking-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ── Success Card ── */
.success-card {
  text-align: center;
  padding: 36px 20px;
}
.success-icon-wrap {
  font-size: 40px;
  margin-bottom: 8px;
}
.success-title {
  font-size: 22px;
  font-weight: 900;
  color: #16a34a;
  margin: 0 0 6px;
}
.success-sub {
  font-size: 13px;
  color: var(--dt-text-sub);
  margin: 0 0 20px;
}
.reference-code-box {
  background: var(--dt-box-bg);
  border: 1px dashed var(--dt-gold);
  display: inline-block;
  padding: 12px 24px;
  border-radius: 0;
  margin-bottom: 24px;
}
.ref-title {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1px;
  color: var(--dt-text-sub);
  display: block;
  margin-bottom: 4px;
}
.ref-code {
  font-size: 18px;
  font-weight: 900;
  font-family: monospace;
  color: var(--dt-gold);
}
.orders-btn {
  padding: 10px 24px;
  background: var(--dt-gold);
  color: #111827;
  border: none;
  font-size: 12px;
  font-weight: 800;
  border-radius: 0;
  cursor: pointer;
}

/* ══════════════════════════════════════════════════════════════════════
   RIGHT STICKY SIDEBAR (RÉCAPITULATIF DU SÉJOUR)
══════════════════════════════════════════════════════════════════════ */
.hotel-sidebar-col {
  position: -webkit-sticky;
  position: sticky;
  top: calc(var(--site-header-h, 76px) + var(--top-nav-h, 52px) + 16px);
  max-height: calc(100vh - var(--site-header-h, 76px) - var(--top-nav-h, 52px) - 24px);
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--dt-card-border) transparent;
  z-index: 30;
}
.hotel-sidebar-col::-webkit-scrollbar {
  width: 5px;
}
.hotel-sidebar-col::-webkit-scrollbar-track {
  background: transparent;
}
.hotel-sidebar-col::-webkit-scrollbar-thumb {
  background: var(--dt-card-border);
  border-radius: 0;
}
.hotel-sidebar-col::-webkit-scrollbar-thumb:hover {
  background: var(--dt-gold);
}
@media (max-width: 900px) {
  .hotel-content-grid {
    grid-template-columns: 1fr;
  }
  .hotel-sidebar-col {
    position: static;
    max-height: none;
    overflow-y: visible;
  }
}

.sticky-summary-card {
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-card-border);
  border-radius: 0;
  box-shadow: var(--dt-shadow);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.summary-head {
  border-bottom: 1px solid var(--dt-card-border);
  padding-bottom: 10px;
}
.summary-title {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: var(--dt-text-main);
  text-transform: uppercase;
}

.summary-hotel-mini {
  display: flex;
  gap: 10px;
  align-items: center;
}
.mini-hotel-thumb {
  width: 58px;
  height: 58px;
  border-radius: 0;
  object-fit: cover;
  flex-shrink: 0;
}
.mini-hotel-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.mini-hotel-name {
  font-size: 13px;
  font-weight: 800;
  color: var(--dt-text-main);
  margin: 0;
  line-height: 1.25;
}
.mini-stars {
  font-size: 11px;
  color: #fbbf24;
}
.mini-city {
  font-size: 10px;
  color: var(--dt-text-sub);
}

/* ── Sidebar Verified Availability Confirmation Box ── */
.sb-verified-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
  background: var(--dt-box-bg);
  border: 1px solid rgba(16, 185, 129, 0.35);
  border-radius: 0 !important;
}

.sb-verified-header {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.sb-check-icon {
  width: 24px;
  height: 24px;
  min-width: 24px;
  border-radius: 0 !important;
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
}

.sb-check-icon svg {
  width: 16px;
  height: 16px;
}

.sb-verified-titles {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sb-verified-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--dt-text-main);
  margin: 0;
  line-height: 1.25;
}

.sb-verified-sub {
  font-size: 10.5px;
  color: var(--dt-text-sub);
  margin: 0;
  line-height: 1.35;
}

.sb-avail-banner {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 8px 10px;
  background: rgba(16, 185, 129, 0.1);
  border-left: 3px solid #10b981;
  border-radius: 0 !important;
  font-size: 11px;
  line-height: 1.45;
  color: #059669;
}

:global(.dark) .sb-avail-banner,
.hotel-detail-page.dark-theme .sb-avail-banner {
  color: #34d399;
  background: rgba(16, 185, 129, 0.15);
}

.sb-green-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #10b981;
  flex-shrink: 0;
  margin-top: 1px;
}

.sb-avail-text {
  color: inherit;
}

.sb-avail-text strong {
  font-weight: 800;
  color: var(--dt-text-main);
}

.sb-cancellation-block {
  padding: 8px 10px;
  background: var(--dt-card-bg);
  border: 1px solid var(--dt-box-border);
  border-radius: 0 !important;
}

.sb-cancel-title-row {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 4px;
}

.sb-cancel-ico {
  width: 13px;
  height: 13px;
  color: var(--dt-gold);
}

.sb-cancel-label {
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--dt-text-main);
}

.sb-cancel-desc {
  font-size: 10.5px;
  line-height: 1.45;
  color: var(--dt-text-sub);
  margin: 0;
}

.sb-cancel-desc strong {
  color: var(--dt-text-main);
  font-weight: 700;
}

.summary-key-values {
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid var(--dt-card-border);
  border-bottom: 1px solid var(--dt-card-border);
  padding: 12px 0;
}
.kv-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
}
.kv-lbl {
  color: var(--dt-text-sub);
}
.kv-val {
  color: var(--dt-text-main);
  font-weight: 600;
  text-align: right;
  max-width: 60%;
}
.highlight-val {
  color: var(--dt-gold);
  font-weight: 700;
}

.summary-price-box {
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-box-border);
  border-radius: 0;
  padding: 12px 14px;
}
.price-row-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 4px;
}
.total-lbl {
  font-size: 12px;
  font-weight: 800;
  color: var(--dt-text-main);
  text-transform: uppercase;
}
.total-figures {
  display: flex;
  align-items: baseline;
  gap: 3px;
}
.total-amt {
  font-size: 20px;
  font-weight: 900;
  color: var(--dt-gold);
}
.total-cur {
  font-size: 12px;
  font-weight: 800;
  color: var(--dt-text-sub);
}
.taxes-notice {
  font-size: 9px;
  color: #16a34a;
  display: block;
}

.summary-cta-wrap {
  display: flex;
  flex-direction: column;
}
.sidebar-action-gold-btn {
  width: 100%;
  padding: 12px;
  background: var(--dt-gold);
  color: #111827;
  border: none;
  border-radius: 0;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s;
}
.sidebar-action-gold-btn:hover:not(:disabled) {
  background: var(--dt-gold-hover);
}
.sidebar-action-gold-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.security-trust-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  color: var(--dt-text-sub);
  line-height: 1.3;
}
.lock-svg {
  width: 14px;
  height: 14px;
  color: var(--dt-gold);
  flex-shrink: 0;
}

/* Spinner */
.btn-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid #111827;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ── Skeletons ── */
.detail-skeleton {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.sk-hero-box {
  height: 300px;
  border-radius: 0;
  background: linear-gradient(90deg, #151d34 25%, #1e2948 50%, #151d34 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
.sk-grid-split {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 24px;
}
.sk-card-line {
  border-radius: 0;
  background: linear-gradient(90deg, #151d34 25%, #1e2948 50%, #151d34 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  margin-bottom: 12px;
}
.h-40 { height: 40px; }
.h-120 { height: 120px; }
.h-200 { height: 200px; }
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
/* ── Guest & Auth Banners in Booking Modal ── */
.guest-checkout-banner {
  background: linear-gradient(135deg, rgba(210, 167, 73, 0.08) 0%, rgba(210, 167, 73, 0.02) 100%);
  border: 1px solid rgba(210, 167, 73, 0.25);
  border-left: 4px solid var(--dt-gold, #d2a749);
  border-radius: 0 !important;
  padding: 14px 16px;
  margin-bottom: 18px;
}
.guest-banner-hdr {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.guest-badge-icon {
  width: 32px;
  height: 32px;
  border-radius: 0 !important;
  background: rgba(210, 167, 73, 0.15);
  color: var(--dt-gold, #d2a749);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
}
.guest-badge-icon svg {
  width: 18px;
  height: 18px;
}
.guest-banner-text {
  flex: 1;
}
.guest-banner-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 800;
  color: var(--dt-text-main);
  margin-bottom: 4px;
}
.guest-quick-tag {
  font-size: 10px;
  font-weight: 700;
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
  padding: 2px 7px;
  border-radius: 0 !important;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.guest-banner-sub {
  font-size: 11px;
  color: var(--dt-text-sub);
  line-height: 1.45;
  margin: 0;
}

.auth-user-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-box-border);
  border-radius: 0 !important;
  margin-bottom: 18px;
  font-size: 11.5px;
  color: var(--dt-text-main);
}
.auth-dot {
  width: 8px;
  height: 8px;
  border-radius: 0 !important;
  background: #10b981;
  box-shadow: 0 0 6px rgba(16, 185, 129, 0.6);
  flex-shrink: 0;
}
.b2b-flag {
  margin-left: auto;
  font-size: 9.5px;
  font-weight: 800;
  text-transform: uppercase;
  background: rgba(59, 130, 246, 0.12);
  color: #3b82f6;
  border: 1px solid rgba(59, 130, 246, 0.25);
  border-radius: 0 !important;
  padding: 2px 7px;
}

/* ── Payment Method Section & Cards ── */
.payment-method-section {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--dt-card-border);
}
.section-subheading-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.section-subheading-svg {
  width: 18px;
  height: 18px;
  color: var(--dt-gold, #d2a749);
  flex-shrink: 0;
}
.section-subheading-icon {
  font-size: 16px;
}
.section-subheading-title {
  font-size: 13.5px;
  font-weight: 800;
  color: var(--dt-text-main);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.payment-options-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.pay-method-card {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  background: var(--dt-card-bg);
  border: 1.5px solid var(--dt-box-border);
  border-radius: 0 !important;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}
.pay-method-card:hover {
  border-color: rgba(210, 167, 73, 0.4);
  background: var(--dt-box-bg);
}
.pay-method-card.active {
  border-color: var(--dt-gold, #d2a749);
  background: rgba(210, 167, 73, 0.05);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}
.pay-radio {
  margin-top: 4px;
  accent-color: var(--dt-gold, #d2a749);
  cursor: pointer;
  transform: scale(1.15);
}
.pay-method-content {
  flex: 1;
}
.pay-method-top {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-bottom: 5px;
}
.pay-badges-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 2px;
}
.pay-badge-auto {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 9.5px;
  font-weight: 800;
  text-transform: uppercase;
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 0 !important;
  padding: 2px 7px;
}
.pay-badge-manual {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 9.5px;
  font-weight: 800;
  text-transform: uppercase;
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: 0 !important;
  padding: 2px 7px;
}
.pay-badge-wallet {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 9.5px;
  font-weight: 800;
  text-transform: uppercase;
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
  border: 1px solid rgba(59, 130, 246, 0.3);
  border-radius: 0 !important;
  padding: 2px 7px;
}
.pay-badge-svg {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}
.pay-brand-tag {
  font-size: 9px;
  font-weight: 800;
  font-family: monospace;
  color: var(--dt-text-sub);
  background: var(--dt-box-bg);
  border: 1px solid var(--dt-box-border);
  border-radius: 0 !important;
  padding: 2px 6px;
}
.pay-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--dt-text-main);
}
.pay-desc {
  font-size: 11px;
  color: var(--dt-text-sub);
  line-height: 1.45;
  margin: 0;
}
.pay-desc strong {
  color: var(--dt-text-main);
  font-weight: 700;
}

/* ══════════════════════════════════════════════════════════════════════
   MOBILE STICKY BOOKING BAR (PHONE VIEW)
══════════════════════════════════════════════════════════════════════ */
.mobile-sticky-booking-bar {
  display: none;
}

@media (max-width: 900px) {
  .mobile-sticky-booking-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 60;
    background: var(--dt-card-bg);
    border-top: 1.5px solid var(--dt-card-border);
    padding: 10px 14px;
    padding-bottom: max(10px, env(safe-area-inset-bottom));
    box-shadow: 0 -8px 25px rgba(0, 0, 0, 0.28);
    border-radius: 0 !important;
    box-sizing: border-box;
    max-width: 100vw;
    overflow: hidden;
  }

  .page-container {
    padding-bottom: 95px !important;
  }

  .mobile-bar-info {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1 1 auto;
    overflow: hidden;
  }

  .mobile-bar-sub {
    font-size: 9.5px;
    font-weight: 700;
    color: var(--dt-text-sub);
    text-transform: uppercase;
    letter-spacing: 0.25px;
    line-height: 1.15;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-bar-price-row {
    display: flex;
    align-items: baseline;
    gap: 4px;
    white-space: nowrap;
    flex-wrap: nowrap;
  }

  .mobile-bar-price-amt {
    font-size: 18px;
    font-weight: 900;
    color: var(--dt-gold, #d2a749);
    line-height: 1.2;
    white-space: nowrap;
  }

  .mobile-bar-price-cur {
    font-size: 11px;
    font-weight: 800;
    color: var(--dt-text-sub);
    white-space: nowrap;
    flex-shrink: 0;
  }

  .mobile-bar-room {
    font-size: 10.5px;
    color: var(--dt-text-main);
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-bar-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .mobile-recap-toggle-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 9px 10px;
    background: var(--dt-box-bg);
    border: 1px solid var(--dt-card-border);
    color: var(--dt-text-main);
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
    flex-shrink: 0;
    cursor: pointer;
    border-radius: 0 !important;
    transition: all 0.2s;
  }
  .mobile-recap-toggle-btn:hover {
    border-color: var(--dt-gold, #d2a749);
    color: var(--dt-gold, #d2a749);
  }

  .mobile-bar-cta-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px 14px;
    background: var(--dt-gold, #d2a749);
    color: #111827;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    white-space: nowrap;
    flex-shrink: 0;
    border: none;
    border-radius: 0 !important;
    cursor: pointer;
    transition: background 0.2s;
  }
  .mobile-bar-cta-btn .cta-label-short {
    display: none;
  }
  .mobile-bar-cta-btn:hover:not(:disabled) {
    background: var(--dt-gold-hover, #c4912c);
  }

  .hotel-sidebar-col {
    scroll-margin-top: 85px;
  }

  .hotel-sidebar-col .sticky-summary-card {
    border-top: 4px solid var(--dt-gold, #d2a749);
  }
}

@media (max-width: 480px) {
  .mobile-sticky-booking-bar {
    gap: 8px;
    padding: 9px 12px;
    padding-bottom: max(9px, env(safe-area-inset-bottom));
  }
  .mobile-bar-price-amt {
    font-size: 16.5px;
  }
  .mobile-bar-price-cur {
    font-size: 10.5px;
  }
  .mobile-recap-toggle-btn {
    padding: 8px 9px;
    font-size: 10.5px;
  }
  .mobile-bar-cta-btn {
    padding: 9px 13px;
    font-size: 11px;
    letter-spacing: 0.35px;
  }
  .mobile-bar-cta-btn .cta-label-full {
    display: none;
  }
  .mobile-bar-cta-btn .cta-label-short {
    display: inline;
  }
}

@media (max-width: 360px) {
  .mobile-bar-price-amt {
    font-size: 15px;
  }
  .mobile-recap-toggle-btn span {
    display: none;
  }
  .mobile-recap-toggle-btn {
    padding: 8px;
  }
  .mobile-bar-cta-btn {
    padding: 9px 10px;
    font-size: 10.5px;
  }
}

/* ══════════════════════════════════════════════════════════════════════
   MOBILE PASSENGER MODAL FULLSCREEN ADAPTATION
══════════════════════════════════════════════════════════════════════ */
@media (max-width: 640px) {
  .passenger-modal-backdrop {
    padding: 0 !important;
    align-items: stretch !important;
    justify-content: stretch !important;
    overflow: hidden !important;
  }

  .passenger-modal-container {
    width: 100% !important;
    max-width: 100% !important;
    height: 100% !important;
    max-height: 100vh !important;
    max-height: 100dvh !important;
    border: none !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }

  .passenger-modal-header {
    padding: 12px 14px !important;
    flex-shrink: 0 !important;
  }

  .modal-title-text {
    font-size: 14px !important;
  }

  .modal-subtitle-text {
    font-size: 10px !important;
  }

  .modal-booking-recap-ribbon {
    padding: 8px 14px !important;
    gap: 6px 12px !important;
    flex-shrink: 0 !important;
  }

  .ribbon-price {
    margin-left: 0 !important;
    width: 100% !important;
    justify-content: space-between !important;
  }

  .passenger-modal-body {
    padding: 14px 14px 90px !important;
    flex: 1 1 auto !important;
    overflow-y: auto !important;
    -webkit-overflow-scrolling: touch;
  }

  .passenger-modal-footer {
    position: fixed !important;
    bottom: 0 !important;
    left: 0 !important;
    right: 0 !important;
    z-index: 30 !important;
    padding: 12px 14px !important;
    padding-bottom: max(12px, env(safe-area-inset-bottom)) !important;
    background: var(--dt-box-bg) !important;
    border-top: 1px solid var(--dt-card-border) !important;
    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3) !important;
  }

  .modal-cancel-btn {
    padding: 10px 14px !important;
    font-size: 11px !important;
  }

  .final-booking-btn {
    flex: 1 !important;
    padding: 12px 12px !important;
    font-size: 11px !important;
    white-space: normal !important;
    line-height: 1.25 !important;
    text-align: center !important;
  }

  .pax-inputs-grid {
    grid-template-columns: 1fr !important;
  }
}

/* ── Special Offers, Strikethrough Discount & Remarks in Room Offers ───── */
.filter-pill-special.active {
  background: linear-gradient(135deg, #be123c 0%, #e11d48 100%) !important;
  color: #ffffff !important;
  border-color: #be123c !important;
}
.special-offer-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  background: linear-gradient(135deg, #be123c 0%, #e11d48 100%);
  color: #ffffff;
}
.hotel-distance-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}
.dist-meta-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  font-size: 11px;
  font-weight: 700;
  background: rgba(148, 163, 184, 0.14);
  color: var(--dt-text-main, #334155);
  border: 1px solid rgba(148, 163, 184, 0.28);
}
.dist-meta-center {
  background: rgba(217, 119, 6, 0.12);
  color: #b45309;
  border-color: rgba(217, 119, 6, 0.35);
}
:global(html.dark) .dist-meta-center,
.hotel-detail-page.dark-theme .dist-meta-center {
  color: #fbbf24;
  background: rgba(217, 119, 6, 0.16);
  border-color: rgba(251, 191, 36, 0.32);
}
.mini-classification-tag {
  display: inline-block;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: #b45309;
  background: rgba(217, 119, 6, 0.12);
  padding: 1px 6px;
  margin: 2px 0;
}
:global(html.dark) .mini-classification-tag,
.hotel-detail-page.dark-theme .mini-classification-tag {
  color: #fbbf24;
}

/* ── Clean MyGo-Style Conditions & Remarques Button + Modal (No Red Inline Box) ── */
.offer-details-trigger-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}
.offer-details-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  font-size: 11.5px;
  font-weight: 700;
  color: #334155;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.18s ease;
}
.offer-details-btn:hover {
  background: #e2e8f0;
  border-color: #94a3b8;
  color: #0f172a;
}
:global(html.dark) .offer-details-btn,
.hotel-detail-page.dark-theme .offer-details-btn {
  color: #cbd5e1;
  background: rgba(148, 163, 184, 0.12);
  border-color: #263b63;
}
:global(html.dark) .offer-details-btn:hover,
.hotel-detail-page.dark-theme .offer-details-btn:hover {
  background: rgba(148, 163, 184, 0.22);
  border-color: #475569;
  color: #ffffff;
}
.offer-details-btn.is-special {
  color: #92400e;
  background: rgba(217, 119, 6, 0.1);
  border-color: rgba(217, 119, 6, 0.38);
}
.offer-details-btn.is-special:hover {
  background: rgba(217, 119, 6, 0.2);
}
:global(html.dark) .offer-details-btn.is-special,
.hotel-detail-page.dark-theme .offer-details-btn.is-special {
  color: #fbbf24;
  background: rgba(217, 119, 6, 0.16);
  border-color: rgba(251, 191, 36, 0.38);
}
.offer-details-ico {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  opacity: 0.85;
}
.offer-tax-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
  background: rgba(148, 163, 184, 0.1);
  border: 1px dashed rgba(148, 163, 184, 0.4);
  border-radius: 999px;
}
:global(html.dark) .offer-tax-pill,
.hotel-detail-page.dark-theme .offer-tax-pill {
  color: #94a3b8;
  border-color: rgba(148, 163, 184, 0.28);
}

.offer-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(7, 17, 36, 0.72);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.offer-modal-card {
  width: 100%;
  max-width: 560px;
  background: var(--dt-box-bg, #ffffff);
  color: var(--dt-text-main, #0f172a);
  border: 1px solid var(--dt-card-border, #e2e8f0);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.42);
  overflow: hidden;
}
.offer-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--dt-card-border, #e2e8f0);
}
.offer-modal-kicker {
  display: block;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  color: #d97706;
  margin-bottom: 3px;
}
.offer-modal-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.3;
}
.offer-modal-close {
  background: transparent;
  border: 1px solid var(--dt-card-border, #cbd5e1);
  color: var(--dt-text-main, #334155);
  width: 32px;
  height: 32px;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
}
.offer-modal-body {
  padding: 16px 20px;
  max-height: 62vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.offer-modal-section {
  padding: 12px 14px;
  background: rgba(148, 163, 184, 0.08);
  border: 1px solid var(--dt-card-border, #e2e8f0);
}
.offer-modal-section-promo {
  background: rgba(217, 119, 6, 0.08);
  border-color: rgba(217, 119, 6, 0.35);
}
.offer-modal-section-tax {
  background: rgba(14, 165, 233, 0.07);
  border-color: rgba(14, 165, 233, 0.3);
}
.offer-modal-section-title {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-bottom: 6px;
}
.offer-modal-list {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  line-height: 1.55;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.offer-modal-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  opacity: 0.9;
}
.offer-modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 20px;
  border-top: 1px solid var(--dt-card-border, #e2e8f0);
}
.offer-modal-btn-secondary {
  padding: 9px 16px;
  font-size: 12px;
  font-weight: 700;
  background: transparent;
  border: 1px solid var(--dt-card-border, #cbd5e1);
  color: var(--dt-text-main, #334155);
  cursor: pointer;
}
.offer-modal-btn-primary {
  padding: 9px 18px;
  font-size: 12px;
  font-weight: 800;
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  color: #ffffff;
  border: none;
  cursor: pointer;
}
.offer-old-price-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  margin-bottom: 2px;
}
.offer-old-price-val {
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  text-decoration: line-through;
}
.offer-discount-badge {
  font-size: 10px;
  font-weight: 800;
  padding: 1px 6px;
  background: rgba(225, 29, 72, 0.15);
  color: #e11d48;
  border: 1px solid rgba(225, 29, 72, 0.35);
}
</style>
