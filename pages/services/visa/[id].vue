<template>
    <div class="w-full flex flex-col gap-6 min-h-[calc(100vh-80px)] py-8 pb-16 bg-gray-50/50 dark:bg-slate-950">
        <!-- Header & Filter Bar -->
        <div class="w-full px-4 sm:px-8 lg:px-12 max-w-[1700px] mx-auto flex flex-col gap-5">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200/80 dark:border-slate-800 pb-5">
                <div class="flex flex-col gap-2">
                    <nuxt-link
                        :to="selectedCategory !== 'all' ? `/services/visa?category=${selectedCategory}` : '/services/visa'"
                        class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-primary transition-colors w-fit"
                    >
                        <UIcon name="i-heroicons-arrow-left" class="w-4 h-4" />
                        <span>Retour aux destinations</span>
                    </nuxt-link>
                    <div class="flex items-center gap-3 flex-wrap">
                        <h1 class="text-2xl md:text-3xl font-extrabold text-secondary dark:text-white uppercase">
                            {{ countryTitle }}
                        </h1>
                        <UBadge
                            v-if="selectedCategory === 'student'"
                            color="primary"
                            variant="subtle"
                            size="md"
                            class="font-bold rounded-none"
                        >
                            <UIcon name="i-heroicons-academic-cap" class="w-4 h-4 mr-1" />
                            Visa d'Études
                        </UBadge>
                    </div>
                    <div class="w-14 h-1 bg-primary"></div>
                </div>

                <!-- Category Filter Pills -->
                <div class="flex flex-wrap items-center gap-2">
                    <button
                        v-for="tab in categoryTabs"
                        :key="tab.value"
                        type="button"
                        @click="selectCategory(tab.value)"
                        :class="[
                            'inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer rounded-none',
                            selectedCategory === tab.value
                                ? 'bg-secondary text-white border-secondary dark:bg-primary dark:border-primary shadow-sm'
                                : 'bg-white dark:bg-slate-900 text-secondary dark:text-slate-200 border-gray-200 dark:border-slate-700 hover:border-primary hover:text-primary'
                        ]"
                    >
                        <UIcon :name="tab.icon" class="w-4 h-4" :class="selectedCategory === tab.value ? 'text-primary dark:text-white' : 'text-primary'" />
                        <span>{{ tab.label }}</span>
                    </button>
                </div>
            </div>

            <!-- Secondary Search / Guarantee / Sort Controls -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white dark:bg-slate-900 p-4 border border-gray-100 dark:border-slate-800 shadow-sm">
                <UInput
                    v-model="search"
                    icon="i-lucide-search"
                    size="md"
                    placeholder="Rechercher une offre ou une durée..."
                    class="w-full sm:flex-1"
                    :ui="{ base: 'rounded-none' }"
                />
                <USelect
                    v-model="selectedGuarantee"
                    value-key="value"
                    :items="guaranteeOptions"
                    size="md"
                    class="w-full sm:w-52"
                />
                <USelect
                    v-model="selectedSort"
                    value-key="value"
                    :items="sortOptions"
                    size="md"
                    class="w-full sm:w-52"
                />
                <UButton
                    v-if="hasActiveFilters"
                    color="neutral"
                    variant="soft"
                    size="md"
                    icon="i-heroicons-x-mark"
                    label="Réinitialiser"
                    class="rounded-none font-bold shrink-0"
                    @click="resetFilters"
                />
            </div>
        </div>

        <!-- Loading Skeletons -->
        <div v-if="loading && !offers.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full px-4 sm:px-8 lg:px-12 max-w-[1700px] mx-auto">
            <div v-for="n in 4" :key="n" class="h-96 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 animate-pulse"></div>
        </div>

        <!-- Offers Grid -->
        <div v-else-if="offers.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full px-4 sm:px-8 lg:px-12 max-w-[1700px] mx-auto">
            <div v-for="(offer, index) in offers" :key="offer?.id || index">
                <UCard :ui="{
                    base: 'group overflow-hidden rounded-none border border-gray-100 dark:border-slate-800 hover:border-primary/30 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 bg-white dark:bg-slate-900 flex flex-col h-full',
                    header: { padding: 'p-0 sm:p-0' },
                    body: { padding: 'p-5 sm:p-5 flex-1' },
                    footer: { padding: 'px-5 py-4 sm:px-5 sm:py-4 bg-gray-50/50 dark:bg-slate-800/50' }
                }">
                    <template #header>
                        <div class="relative overflow-hidden aspect-[4/3] bg-gray-100 dark:bg-slate-800">
                            <img :src="offer?.country_flag" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" :alt="offer?.name || 'Offre Visa'"/>
                            <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <!-- Category Badge -->
                            <div
                                v-if="offer?.category === 'student'"
                                class="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-3 py-1 bg-[#0C1C39]/95 text-[#E1AF5A] border border-[#E1AF5A]/70 text-xs font-bold uppercase tracking-wider shadow-md"
                            >
                                <UIcon name="i-heroicons-academic-cap" class="w-3.5 h-3.5" />
                                <span>Visa d'Études</span>
                            </div>
                            <div
                                v-else
                                class="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 text-secondary dark:text-slate-200 border border-gray-200/80 dark:border-slate-700 text-[11px] font-bold uppercase tracking-wider shadow-sm"
                            >
                                <span>Visa Classique</span>
                            </div>
                        </div>
                    </template>
                    <template #default>
                        <div class="flex flex-col gap-2">
                            <h3 class="text-xl font-bold text-secondary dark:text-white line-clamp-2 leading-tight group-hover:text-primary transition-colors cursor-pointer" :title="offer?.name" @click="openForm(offer?.id)">
                                {{ offer?.name }}
                            </h3>
                            <div class="flex items-center gap-2 text-gray-500 dark:text-slate-400 text-sm mt-0.5">
                                <UIcon name="i-heroicons-clock" class="w-4 h-4 text-primary shrink-0" />
                                <span>{{ truncate(offer?.duration || 'Traitement rapide', 34) }}</span>
                            </div>
                            <p
                                v-if="offer?.bio"
                                dir="auto"
                                class="text-xs text-gray-600 dark:text-slate-400 line-clamp-2 leading-relaxed mt-1 pt-2 border-t border-gray-100 dark:border-slate-800"
                            >
                                {{ stripHtml(offer.bio) }}
                            </p>
                        </div>
                    </template>
                    <template #footer>
                        <div class="flex flex-col gap-4">
                            <div class="flex flex-col-reverse xl:flex-row justify-between items-start xl:items-center gap-3">
                                <UBadge class="w-fit shadow-sm" variant="subtle" :color="guaranteeColor(offer?.guarantee)">
                                    <div class="font-bold flex items-center gap-1">
                                        <UIcon name="i-heroicons-shield-check" class="w-4 h-4" v-if="offer?.guarantee !== 'without'" />
                                        {{ guaranteeValue(offer?.guarantee) }}
                                    </div>
                                </UBadge>
                                <div class="text-primary font-bold text-xl flex items-baseline gap-1">
                                    <span class="text-xs text-gray-400 font-normal">À partir de</span>
                                    {{ formatPrice(offer?.price) }} <span class="text-xs text-gray-500 font-medium">DZD</span>
                                </div>
                            </div>
                            <UButton block class="font-bold rounded-none shadow-md hover:shadow-lg transition-all cursor-pointer" size="lg" color="primary" label="Voir les détails" @click="openForm(offer?.id)">
                                <template #trailing>
                                    <UIcon name="i-heroicons-arrow-right" class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </template>
                            </UButton>
                        </div>
                    </template>
                </UCard>
            </div>
        </div>

        <!-- Empty State -->
        <div
            v-else
            class="w-full max-w-xl mx-auto px-4"
        >
            <div class="py-14 px-6 text-center bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col items-center gap-4">
                <div class="w-14 h-14 bg-primary/10 text-primary flex items-center justify-center">
                    <UIcon :name="selectedCategory === 'student' ? 'i-heroicons-academic-cap' : 'i-heroicons-ticket'" class="w-8 h-8" />
                </div>
                <h2 class="text-lg font-bold text-secondary dark:text-white">
                    Aucune offre Visa trouvée
                </h2>
                <p class="text-sm text-gray-500 dark:text-slate-400">
                    Aucune offre ne correspond aux critères sélectionnés pour cette destination.
                </p>
                <div class="flex flex-wrap gap-3 justify-center">
                    <UButton
                        v-if="hasActiveFilters"
                        color="primary"
                        class="rounded-none font-bold"
                        label="Réinitialiser les filtres"
                        @click="resetFilters"
                    />
                    <UButton
                        to="/services/visa"
                        color="neutral"
                        variant="soft"
                        class="rounded-none font-bold"
                        label="Autres destinations"
                    />
                </div>
            </div>
        </div>

        <div v-if="pagination.totalPages > 1" class="w-full flex justify-center">
            <UPagination
                :page="(pagination.pageIndex || 0) + 1"
                :items-per-page="pagination.pageSize"
                :total="pagination.totalItems"
                @update:page="onPageChange"
            />
        </div>
    </div>
</template>

<script setup>
import OrderForm from '~/components/modals/OrderForm.vue'
import { useAuthStore, refDebounced } from '#imports'

const authStore = useAuthStore()
const authorization = authStore.Authorization
const route = useRoute()
const router = useRouter()
const { id } = route.params

const VALID_CATEGORIES = ['all', 'standard', 'student']
const resolveCategoryFromQuery = (val) => {
    const raw = Array.isArray(val) ? val[0] : val
    return VALID_CATEGORIES.includes(raw) ? raw : 'all'
}

const selectedCategory = ref(resolveCategoryFromQuery(route.query.category))
const search = ref('')
const searchDebounced = refDebounced(search, 250)
const selectedGuarantee = ref('all')
const selectedSort = ref('newest')
const offers = ref([])
const loading = ref(false)
const knownCountryName = ref('')

const categoryTabs = [
    { value: 'all', label: 'Toutes', icon: 'i-heroicons-squares-2x2' },
    { value: 'standard', label: 'Visa Classique', icon: 'i-heroicons-ticket' },
    { value: 'student', label: "Visa d'Études", icon: 'i-heroicons-academic-cap' },
]

const guaranteeOptions = [
    { label: 'Toutes les garanties', value: 'all' },
    { label: 'Avec garantie de retour', value: 'with' },
    { label: 'Demi garantie', value: 'half' },
    { label: 'Sans garantie de retour', value: 'without' },
]

const sortOptions = [
    { label: 'Plus récentes', value: 'newest' },
    { label: 'Prix croissant', value: 'price_asc' },
    { label: 'Prix décroissant', value: 'price_desc' },
]

const countryTitle = computed(() => {
    const name = offers.value[0]?.country_name || knownCountryName.value
    if (name) {
        return selectedCategory.value === 'student' ? `Visa d'Études — ${name}` : `Offres Visa — ${name}`
    }
    return selectedCategory.value === 'student' ? "Offres Visa d'Études" : 'Offres Visa'
})

const hasActiveFilters = computed(() => {
    return (
        selectedCategory.value !== 'all' ||
        Boolean(search.value?.trim()) ||
        selectedGuarantee.value !== 'all' ||
        selectedSort.value !== 'newest'
    )
})

const overlay = useOverlay()

const openForm = async (offerId) => {
    const form = overlay.create(OrderForm, {
        props: {
            id: offerId,
            service: 'visa'
        },
    })
    form.open()
}

const pagination = ref({
    pageIndex: 0,
    pageSize: 12,
    totalItems: 0,
    totalPages: 1
})

const truncate = (string, value) => {
    if (!string) return ''
    return string.length > value ? string.substring(0, value) + '…' : string
}

const stripHtml = (html) => {
    if (!html) return ''
    return String(html)
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\s+/g, ' ')
        .trim()
}

const formatPrice = (val) => {
    const num = Number(val) || 0
    return num.toLocaleString('fr-FR')
}

const guaranteeValue = (value) => {
    const guarantee = {
        with: 'Avec garantie de retour',
        without: 'Sans garantie de retour',
        half: 'Demi garantie'
    }[value]
    return guarantee || 'Standard'
}

const guaranteeColor = (value) => {
    const color = {
        with: 'success',
        without: 'error',
        half: 'primary'
    }[value]
    return color || 'primary'
}

const getOffers = async (page = 1) => {
    loading.value = true
    try {
        const url = authorization?.token ? '/client/visa' : '/visa'
        const params = new URLSearchParams()
        params.set('page', String(page))
        params.set('per_page', '12')
        if (selectedCategory.value !== 'all') {
            params.set('category', selectedCategory.value)
        }
        if (search.value?.trim()) {
            params.set('search', search.value.trim())
        }
        if (selectedGuarantee.value !== 'all') {
            params.set('guarantee', selectedGuarantee.value)
        }
        if (selectedSort.value !== 'newest') {
            params.set('sort', selectedSort.value)
        }
        const response = await sendApi(`${url}/${id}/offers?${params.toString()}`, null, 'GET')
        offers.value = response?.data?.data || []
        if (offers.value[0]?.country_name) {
            knownCountryName.value = offers.value[0].country_name
        }
        if (response?.pagination) {
            pagination.value = {
                pageIndex: (response.pagination.current_page || 1) - 1,
                pageSize: response.pagination.per_page || 12,
                totalItems: response.pagination.total_items || 0,
                totalPages: response.pagination.total_pages || 1
            }
        }
    } catch {
        offers.value = []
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
    getOffers(1)
}

const resetFilters = () => {
    search.value = ''
    selectedGuarantee.value = 'all'
    selectedSort.value = 'newest'
    selectedCategory.value = 'all'
    const nextQuery = { ...route.query }
    delete nextQuery.category
    router.replace({ query: nextQuery })
    getOffers(1)
}

const onPageChange = async (page) => {
    await getOffers(page)
}

watch(() => route.query.category, (newCat) => {
    const normalized = resolveCategoryFromQuery(newCat)
    if (normalized !== selectedCategory.value) {
        selectedCategory.value = normalized
        getOffers(1)
    }
})

watch([searchDebounced, selectedGuarantee, selectedSort], () => {
    getOffers(1)
})

onMounted(() => {
    getOffers(1)
})
</script>

<style lang="scss" scoped>

</style>