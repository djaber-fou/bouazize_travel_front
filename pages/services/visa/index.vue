<template>
    <div class="min-h-[calc(100vh-80px)] px-6 md:px-15 flex flex-col gap-8 items-center py-8 pb-16">
        <div class="w-full flex flex-col gap-6 border-b border-gray-100 dark:border-slate-800 pb-6">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 w-full">
                <div class="flex flex-col gap-2 w-full md:w-auto">
                    <div class="flex items-center gap-2.5 flex-wrap">
                        <h1 class="text-secondary dark:text-white text-2xl md:text-3xl font-extrabold uppercase">
                            {{ pageTitle }}
                        </h1>
                        <UBadge
                            v-if="selectedCategory === 'student'"
                            color="primary"
                            variant="subtle"
                            size="md"
                            class="font-bold rounded-none"
                        >
                            <UIcon name="i-heroicons-academic-cap" class="w-4 h-4 mr-1" />
                            Études à l'étranger
                        </UBadge>
                    </div>
                    <div class="w-16 h-1 bg-primary"></div>
                    <p class="text-sm text-gray-500 dark:text-slate-400 max-w-2xl">
                        {{ pageSubtitle }}
                    </p>
                </div>

                <div class="w-full md:w-80">
                    <UInput
                        v-model="search"
                        icon="i-lucide-search"
                        size="lg"
                        placeholder="Rechercher un pays..."
                        :ui="{ base: 'shadow-sm rounded-none' }"
                    />
                </div>
            </div>

            <!-- Category Filter Tabs -->
            <div class="flex flex-wrap items-center gap-2">
                <button
                    v-for="tab in categoryTabs"
                    :key="tab.value"
                    type="button"
                    @click="selectCategory(tab.value)"
                    :class="[
                        'inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer rounded-none',
                        selectedCategory === tab.value
                            ? 'bg-secondary text-white border-secondary dark:bg-primary dark:border-primary shadow-md'
                            : 'bg-white dark:bg-slate-900 text-secondary dark:text-slate-200 border-gray-200 dark:border-slate-700 hover:border-primary hover:text-primary'
                    ]"
                >
                    <UIcon :name="tab.icon" class="w-4 h-4" :class="selectedCategory === tab.value ? 'text-primary dark:text-white' : 'text-primary'" />
                    <span>{{ tab.label }}</span>
                </button>
            </div>
        </div>

        <!-- Loading Skeletons -->
        <div v-if="loading && !countries.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
            <div v-for="n in 4" :key="n" class="aspect-[3/4] bg-gray-100 dark:bg-slate-800 animate-pulse border border-gray-200 dark:border-slate-700"></div>
        </div>

        <!-- Countries Grid -->
        <div v-else-if="countries.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
            <div
                class="relative group cursor-pointer overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500"
                v-for="(country, index) in countries"
                :key="country.id || index"
            >
                <nuxt-link :to="countryLink(country.id)">
                    <img
                        :src="country.landmark ?? '/images/illustrations/landmark.png'"
                        :alt="country.country"
                        class="aspect-[3/4] w-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    <div
                        v-if="selectedCategory === 'student'"
                        class="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1 bg-[#0C1C39]/90 text-[#E1AF5A] border border-[#E1AF5A]/60 text-xs font-bold uppercase tracking-wider shadow-lg backdrop-blur-sm"
                    >
                        <UIcon name="i-heroicons-academic-cap" class="w-3.5 h-3.5" />
                        <span>Visa d'Études</span>
                    </div>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-5">
                        <div class="flex items-center gap-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                            <div class="w-10 h-8 rounded-sm overflow-hidden ring-2 ring-white/50 shadow-xl shrink-0 bg-white/20">
                                <img :src="country.flag" :alt="country.country" class="w-full h-full object-cover" />
                            </div>
                            <div class="text-white text-2xl font-bold tracking-wide drop-shadow-md">
                                {{ country.country }}
                            </div>
                        </div>
                    </div>
                </nuxt-link>
            </div>
        </div>

        <!-- Empty State -->
        <div
            v-else
            class="w-full max-w-xl mx-auto py-16 px-6 text-center bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col items-center gap-4"
        >
            <div class="w-14 h-14 bg-primary/10 text-primary flex items-center justify-center">
                <UIcon :name="selectedCategory === 'student' ? 'i-heroicons-academic-cap' : 'i-heroicons-globe-alt'" class="w-8 h-8" />
            </div>
            <h2 class="text-lg font-bold text-secondary dark:text-white">
                Aucune destination disponible
            </h2>
            <p class="text-sm text-gray-500 dark:text-slate-400">
                Aucune destination ne correspond à votre filtre actuel. Essayez une autre catégorie ou réinitialisez votre recherche.
            </p>
            <UButton
                v-if="selectedCategory !== 'all' || search"
                color="primary"
                class="rounded-none font-bold"
                label="Voir tous les visas"
                @click="resetFilters"
            />
        </div>

        <UPagination
            v-if="pagination.totalPages > 1"
            :page="(pagination.pageIndex || 0) + 1"
            :items-per-page="pagination.pageSize"
            :total="pagination.totalItems"
            @update:page="onPageChange"
        />
    </div>
</template>

<script setup>
import { refDebounced } from '#imports'

const route = useRoute()
const router = useRouter()

const VALID_CATEGORIES = ['all', 'standard', 'student']
const resolveCategoryFromQuery = (val) => {
    const raw = Array.isArray(val) ? val[0] : val
    return VALID_CATEGORIES.includes(raw) ? raw : 'all'
}

const selectedCategory = ref(resolveCategoryFromQuery(route.query.category))
const search = ref('')
const searchDebounced = refDebounced(search, 250)
const countries = ref([])
const loading = ref(false)

const categoryTabs = [
    { value: 'all', label: 'Tous les Visas', icon: 'i-heroicons-globe-alt' },
    { value: 'standard', label: 'Visa Classique', icon: 'i-heroicons-ticket' },
    { value: 'student', label: "Visa d'Études", icon: 'i-heroicons-academic-cap' },
]

const pageTitle = computed(() => {
    if (selectedCategory.value === 'student') return "Visa d'Études — Destinations"
    if (selectedCategory.value === 'standard') return 'Visa Classique — Destinations'
    return 'Choisissez votre destination'
})

const pageSubtitle = computed(() => {
    if (selectedCategory.value === 'student') {
        return "Sélectionnez votre pays d'études pour consulter nos offres dédiées, conditions d'admission et documents requis."
    }
    if (selectedCategory.value === 'standard') {
        return 'Découvrez nos destinations de visa touristique et affaires avec accompagnement complet.'
    }
    return "Explorez toutes nos destinations de Visa Classique et Visa d'Études à travers le monde."
})

const pagination = ref({
    pageIndex: 0,
    pageSize: 12,
    totalItems: 0,
    totalPages: 1
})

const countryLink = (countryId) => {
    if (selectedCategory.value !== 'all') {
        return `/services/visa/${countryId}?category=${selectedCategory.value}`
    }
    return `/services/visa/${countryId}`
}

const getCountries = async (page = 1) => {
    loading.value = true
    try {
        const params = new URLSearchParams()
        params.set('page', String(page))
        params.set('per_page', '12')
        if (search.value?.trim()) {
            params.set('search', search.value.trim())
        }
        if (selectedCategory.value !== 'all') {
            params.set('category', selectedCategory.value)
        }
        const response = await sendApi(`/visa?${params.toString()}`, null, 'GET')
        countries.value = response?.data?.data || []
        if (response?.pagination) {
            pagination.value = {
                pageIndex: (response.pagination.current_page || 1) - 1,
                pageSize: response.pagination.per_page || 12,
                totalItems: response.pagination.total_items || 0,
                totalPages: response.pagination.total_pages || 1
            }
        }
    } catch {
        countries.value = []
    } finally {
        loading.value = false
    }
}

const selectCategory = (cat) => {
    if (selectedCategory.value === cat) return
    selectedCategory.value = cat
    const nextQuery = { ...route.query }
    if (cat === 'all') {
        delete nextQuery.category
    } else {
        nextQuery.category = cat
    }
    router.replace({ query: nextQuery })
    getCountries(1)
}

const resetFilters = () => {
    search.value = ''
    selectCategory('all')
    getCountries(1)
}

const onPageChange = async (page) => {
    await getCountries(page)
}

watch(() => route.query.category, (newCat) => {
    const normalized = resolveCategoryFromQuery(newCat)
    if (normalized !== selectedCategory.value) {
        selectedCategory.value = normalized
        getCountries(1)
    }
})

watch(searchDebounced, () => {
    getCountries(1)
})

onMounted(() => {
    getCountries(1)
})
</script>

<style lang="scss" scoped>

</style>
