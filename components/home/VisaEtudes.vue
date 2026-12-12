<template>
    <div id="visa-etudes-section" class="px-6 md:px-12 py-20 md:py-24 bg-white dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 transition-colors duration-300">
        <div class="max-w-7xl mx-auto">
            <!-- Section Header -->
            <div class="flex flex-col gap-3 items-center mb-14 text-center">
                <h2 class="text-3xl md:text-4xl lg:text-5xl font-extrabold text-secondary dark:text-white uppercase tracking-tight">
                    Visa <span class="text-primary">d'Études</span>
                </h2>
                <div class="h-1 w-16 bg-primary rounded-full"></div>
                <p class="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl text-sm md:text-base font-light">
                    Préparez votre projet d'études à l'étranger avec notre accompagnement complet, de la constitution du dossier jusqu'à l'obtention de votre visa.
                </p>
            </div>

            <!-- Carousel when destinations exist (or while loading) -->
            <div v-if="!loaded || countries.length > 0" class="relative px-2">
                <swiper-container ref="containerRef" class="pb-10">
                    <swiper-slide v-for="(country, index) in countries" :key="country.id || index" class="py-4">
                        <nuxt-link :to="`/services/visa/${country.id}?category=student`" class="block group relative overflow-hidden bg-gray-50 aspect-[3/4] border border-gray-100 dark:border-slate-800 hover:shadow-lg transition-all duration-300">
                            <!-- Image -->
                            <img :src="country.landmark ?? '/images/illustrations/landmark.png'" class="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" :alt="country.country" />

                            <!-- Category Tag -->
                            <div class="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1 bg-[#0C1C39]/90 text-[#E1AF5A] border border-[#E1AF5A]/60 text-[11px] font-bold uppercase tracking-wider shadow-md backdrop-blur-sm">
                                <Icon name="i-heroicons-academic-cap" class="w-3.5 h-3.5" />
                                <span>Études</span>
                            </div>

                            <!-- Gradient Overlay -->
                            <div class="absolute inset-0 bg-gradient-to-t from-secondary/85 via-secondary/20 to-transparent"></div>

                            <!-- Content -->
                            <div class="absolute inset-x-0 bottom-0 p-6 flex flex-col items-center text-center">
                                <div class="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-md mb-3 shrink-0 bg-white/20 flex items-center justify-center">
                                    <img :src="country.flag" :alt="country.country" class="w-full h-full object-cover" />
                                </div>
                                <h3 class="text-xl font-bold text-white uppercase tracking-wider">{{ country.country }}</h3>
                                <div class="w-0 h-0.5 bg-primary mt-3 group-hover:w-12 transition-all duration-300"></div>
                            </div>
                        </nuxt-link>
                    </swiper-slide>

                    <!-- See More Slide -->
                    <swiper-slide class="py-4">
                        <nuxt-link to="/services/visa?category=student" class="block group relative overflow-hidden bg-secondary aspect-[3/4] hover:shadow-lg transition-all duration-300 flex flex-col items-center justify-center border border-secondary-light">
                            <div class="w-10 h-10 md:w-12 md:h-12 rounded-none border border-primary/30 flex items-center justify-center mb-4 md:mb-6 group-hover:bg-primary group-hover:text-secondary text-primary transition-all duration-300">
                                <Icon name="i-heroicons-arrow-right" class="w-5 h-5"/>
                            </div>
                            <h3 class="text-sm md:text-lg font-bold text-white uppercase tracking-widest text-center px-4 leading-relaxed break-words">Toutes nos<br/>destinations</h3>
                        </nuxt-link>
                    </swiper-slide>
                </swiper-container>
            </div>

            <!-- Editorial CTA Fallback if no student visa destination is active yet -->
            <div v-else class="relative overflow-hidden bg-secondary border border-primary/30 shadow-lg">
                <img src="/images/services/visa_etudes.jpg" alt="Visa d'Études" class="absolute inset-0 w-full h-full object-cover opacity-30" />
                <div class="absolute inset-0 bg-gradient-to-r from-secondary/95 via-secondary/85 to-secondary/70"></div>
                <div class="relative z-10 p-8 md:p-14 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
                    <div class="flex flex-col gap-3 max-w-xl">
                        <div class="inline-flex items-center gap-2 self-center md:self-start px-3 py-1 bg-primary/15 border border-primary/40 text-primary text-xs font-bold uppercase tracking-widest">
                            <Icon name="i-heroicons-academic-cap" class="w-4 h-4" />
                            <span>Études à l'étranger</span>
                        </div>
                        <h3 class="text-2xl md:text-3xl font-extrabold text-white uppercase tracking-tight">
                            Votre avenir académique commence ici
                        </h3>
                        <p class="text-slate-300 text-sm md:text-base font-light">
                            Consultez nos programmes et destinations de Visa d'Études avec suivi personnalisé de votre dossier.
                        </p>
                    </div>
                    <nuxt-link
                        to="/services/visa?category=student"
                        class="inline-flex items-center gap-3 px-7 py-4 bg-primary hover:bg-primary/90 text-secondary font-extrabold uppercase tracking-widest text-xs md:text-sm transition-all duration-300 shadow-lg shrink-0"
                    >
                        <span>Découvrir les offres</span>
                        <Icon name="i-heroicons-arrow-right" class="w-4 h-4" />
                    </nuxt-link>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
const containerRef = ref(null)
const swiper = useSwiper(containerRef, {
  effect: 'creative',
  loop: false,
  slidesPerView: 4,
  spaceBetween: 30,
  breakpoints: {
    320: { slidesPerView: 1.2, spaceBetween: 20 },
    640: { slidesPerView: 2.2, spaceBetween: 20 },
    1024: { slidesPerView: 3.2, spaceBetween: 30 },
    1280: { slidesPerView: 4, spaceBetween: 30 },
  }
})

const countries = ref([])
const loaded = ref(false)

onMounted(() => {
    getStudentVisaCountries()
})

const getStudentVisaCountries = async () => {
    try {
        const response = await sendApi(`/visa?category=student&page=1&per_page=12`, null, 'GET')
        const list = response?.data?.data || (Array.isArray(response?.data) ? response.data : [])
        countries.value = list.slice(0, 3)
    } catch (e) {
        console.error(e)
        countries.value = []
    } finally {
        loaded.value = true
    }
}
</script>
