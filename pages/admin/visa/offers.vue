<template>
    <div class="w-full space-y-4 pb-4">
        <div class="flex flex-col gap-5">
            <div class="flex flex-col sm:flex-row justify-between gap-3">
                <div class="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <UInput
                        v-model="search"
                        icon="i-lucide-search"
                        size="md"
                        variant="outline"
                        placeholder="Rechercher une offre ou un pays..."
                        class="w-full sm:w-72"
                    />
                    <USelect
                        v-model="categoryFilter"
                        value-key="value"
                        :items="categoryFilterOptions"
                        size="md"
                        class="w-full sm:w-52"
                        placeholder="Catégorie"
                    />
                </div>
                <UButton
                    @click="openForm"
                    :ui="{leadingIcon:'text-neutral'}"
                    class="font-bold w-fit"
                    icon="i-material-symbols-add-2"
                    label="Ajouter une offre"
                />
            </div>
            <div class="overflow-x-auto bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm">
                <UTable
                    :sticky="true"
                    ref="table"
                    v-model:pagination="pagination"
                    :data="data"
                    :columns="columns"
                    :loading="loading && !data.length"
                    :empty="loading?'chargement en cours...':'Données non trouvées'"
                    class="w-full"
                />
            </div>

            <div class="flex justify-center border-t border-default pt-4">
                <UPagination
                    :default-page="(table?.tableApi?.getState().pagination.pageIndex || 0) + 1"
                    :items-per-page="table?.tableApi?.getState().pagination.pageSize"
                    :total="table?.tableApi?.getState().pagination.totalItems"
                    @update:page="onPageChange"
                />
            </div>
        </div>

        <USlideover
            fullscreen
            v-model:open="open"
            :title="action === 'Ajouter' ? 'Ajouter une offre Visa' : 'Modifier l\'offre Visa'"
            close-icon="i-lucide-arrow-right"
            :close="{
                color: 'secondary',
                class: 'cursor-pointer',
            }"
            :ui="{
                content: 'w-screen max-w-4xl max-w-full',
                width: 'max-w-4xl',
                body: 'p-6 sm:p-8'
            }"
        >
            <template #body>
                <div class="flex flex-col gap-6 max-w-3xl mx-auto pb-12">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <UFormField v-if="action=='Modifier'" :ui="{label:'text-secondary font-bold'}" label="Disponibilité" name="available" class="md:col-span-2">
                            <USwitch v-model="offer.available" />
                        </UFormField>

                        <UFormField :ui="{label:'text-secondary font-bold'}" label="Catégorie de Visa" name="category">
                            <USelect
                                placeholder="Catégorie"
                                value-key="value"
                                v-model="offer.category"
                                :items="categoryOptions"
                                class="w-full"
                            />
                        </UFormField>

                        <UFormField :ui="{label:'text-secondary font-bold'}" label="Pays" name="country">
                            <USelectMenu
                                placeholder="Pays"
                                @change="() => offer.country_id = country?.value"
                                v-model:search-term="searchCountry"
                                v-model="country"
                                :avatar="country?.avatar"
                                :items="countries"
                                class="w-full"
                            />
                        </UFormField>

                        <UFormField :ui="{label:'text-secondary font-bold'}" label="Fournisseur" name="provider_id">
                            <USelectMenu
                                placeholder="Fournisseur"
                                @change="() => offer.provider_id = provider?.value"
                                v-model:search-term="searchProvider"
                                v-model="provider"
                                :avatar="provider?.avatar"
                                :items="providers"
                                class="w-full"
                            />
                        </UFormField>

                        <UFormField :ui="{label:'text-secondary font-bold'}" label="Nom de l'offre" name="name">
                            <UInput placeholder="Ex: Visa d'Études France - Campus France" v-model="offer.offer_name" class="w-full"/>
                        </UFormField>

                        <UFormField :ui="{label:'text-secondary font-bold'}" label="Durée / Délai" name="duration">
                            <UInput placeholder="Ex: 15 à 30 jours" v-model="offer.duration" class="w-full"/>
                        </UFormField>

                        <UFormField :ui="{label:'text-secondary font-bold'}" label="Garantie" name="guarantee">
                            <USelect placeholder="Type de garantie" v-model="offer.guarantee" :items="guaranteeTypes" class="w-full" />
                        </UFormField>

                        <UFormField :ui="{label:'text-secondary font-bold'}" label="Prix d'achat (DZD)" name="purchase_price">
                            <UInput placeholder="0.00" v-model="offer.purchase_price" class="w-full"/>
                        </UFormField>

                        <UFormField :ui="{label:'text-secondary font-bold'}" label="Prix entreprise B2B (DZD)" name="business_price">
                            <UInput placeholder="0.00" v-model="offer.b2b_price" class="w-full"/>
                        </UFormField>

                        <UFormField :ui="{label:'text-secondary font-bold'}" label="Prix individuel B2C (DZD)" name="individual_price">
                            <UInput placeholder="0.00" v-model="offer.b2c_price" class="w-full"/>
                        </UFormField>

                        <UFormField :ui="{label:'text-primary font-bold'}" label="Part TroveSeek B2C / Individuel (DZD)" name="troveseek_commission">
                            <UInput type="number" min="0" placeholder="Ex: 3000" v-model="offer.troveseek_commission" class="w-full"/>
                        </UFormField>

                        <UFormField :ui="{label:'text-primary font-bold'}" label="Part TroveSeek B2B / Entreprise (DZD)" name="troveseek_commission_b2b">
                            <UInput type="number" min="0" placeholder="Ex: 1500" v-model="offer.troveseek_commission_b2b" class="w-full"/>
                        </UFormField>
                    </div>

                    <!-- Rich-Text Bio / Description -->
                    <div class="pt-4 border-t border-gray-100 dark:border-slate-800 space-y-2">
                        <label class="block text-sm font-bold text-secondary dark:text-white">
                            Description détaillée (Bio)
                        </label>
                        <p class="text-xs text-gray-500">
                            Présentez les conditions, détails du programme, délais ou avantages de ce visa (idéal pour Visa d'Études). Prend en charge le français et l'arabe.
                        </p>
                        <RichTextEditor
                            v-model="offer.bio"
                            placeholder="Décrivez les conditions d'admission, l'accompagnement inclus, les délais de traitement et toute information utile..."
                        />
                    </div>

                    <!-- Documents Required -->
                    <UFormField :ui="{label:'text-secondary font-bold'}" label="Documents requis" name="documents">
                        <div class="flex flex-col gap-3">
                            <UInput
                                placeholder="Ex: Passeport, Attestation d'inscription, Relevé de notes..."
                                v-model="newDocument"
                                class="w-full"
                                @keyup.enter.prevent="addDocument"
                            >
                                <template #trailing>
                                    <UButton
                                        color=""
                                        class="bg-primary text-white"
                                        variant=""
                                        size="sm"
                                        icon="i-lucide-plus"
                                        aria-label="Ajouter un document"
                                        @click="addDocument"
                                    />
                                </template>
                            </UInput>
                            <div class="w-full flex flex-wrap gap-2">
                                <div v-for="(docLabel, index) in offer.documents" :key="index">
                                    <div class="flex gap-2 items-center bg-secondary py-1.5 px-3 rounded-none text-white text-xs font-bold">
                                        <span>{{ docLabel }}</span>
                                        <UIcon @click="removeDocument(index)" name="i-material-symbols-close" class="cursor-pointer hover:text-primary"/>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </UFormField>

                    <div class="pt-2">
                        <UButton
                            @click="() => {
                                if (action === 'Modifier') {
                                    updateOffer(offer.id)
                                } else {
                                    addOffer()
                                }
                            }"
                            :loading="loading"
                            loading-icon="i-lucide-loader-circle"
                            :label="action === 'Modifier' ? 'Enregistrer les modifications' : 'Créer l\'offre'"
                            class="w-fit font-bold px-6"
                        />
                    </div>
                </div>
            </template>
        </USlideover>

        <!-- Delete Offer Confirmation Modal -->
        <UModal v-model:open="deleteModalOpen" title="Supprimer cette offre">
            <template #body>
                <div class="space-y-4">
                    <p class="text-sm text-gray-700 dark:text-slate-300">
                        Êtes-vous sûr de vouloir supprimer l'offre
                        <span class="font-bold text-secondary dark:text-white">« {{ offerToDelete?.name }} »</span> ?
                        Cette action est irréversible.
                    </p>
                    <div
                        v-if="(offerToDelete?.orders_count || 0) > 0"
                        class="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2"
                    >
                        <UIcon name="i-heroicons-exclamation-triangle" class="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                            Attention : cette offre est associée à <strong>{{ offerToDelete.orders_count }}</strong> commande(s). Sa suppression entraînera également la suppression des commandes liées.
                        </span>
                    </div>
                </div>
            </template>
            <template #footer>
                <div class="w-full flex justify-end gap-2">
                    <UButton variant="ghost" color="neutral" label="Annuler" :disabled="deletingOffer" @click="deleteModalOpen = false" />
                    <UButton
                        color="error"
                        class="font-bold"
                        icon="i-material-symbols-delete-outline"
                        label="Supprimer"
                        :loading="deletingOffer"
                        loading-icon="i-lucide-loader-circle"
                        @click="confirmDeleteOffer"
                    />
                </div>
            </template>
        </UModal>
    </div>
</template>

<script setup>
import { h, resolveComponent } from 'vue'
import { refDebounced } from '#imports'
import { UIcon } from '#components'
import ExpandableTitle from '~/components/common/ExpandableTitle.vue'
import RichTextEditor from '~/components/common/RichTextEditor.vue'

const UBadge = resolveComponent('UBadge')

definePageMeta({
    layout: 'admin',
})

const open = ref(false)

const categoryOptions = [
    { label: 'Visa Classique', value: 'standard' },
    { label: "Visa d'Études", value: 'student' },
]

const categoryFilterOptions = [
    { label: 'Toutes les catégories', value: 'all' },
    { label: 'Visa Classique', value: 'standard' },
    { label: "Visa d'Études", value: 'student' },
]

const categoryFilter = ref('all')

const defaultOffer = () => ({
    id: null,
    country_id: null,
    provider_id: null,
    offer_name: null,
    category: 'standard',
    bio: '',
    duration: null,
    available: false,
    guarantee: null,
    purchase_price: null,
    b2b_price: null,
    b2c_price: null,
    troveseek_commission: 0,
    troveseek_commission_b2b: 0,
    documents: [],
})

const offer = ref(defaultOffer())

const openForm = () => {
    action.value = 'Ajouter'
    offer.value = defaultOffer()
    country.value = null
    provider.value = null
    newDocument.value = null
    open.value = true
}

const guaranteeTypes = ref([
    { label: 'Totale', value: 'with' },
    { label: 'Demi', value: 'half' },
    { label: 'Sans', value: 'without' }
])
const newDocument = ref(null)

const table = useTemplateRef('table')

const columns = [
    {
        accessorKey: 'name',
        header: 'Offre',
        cell: ({ row }) => {
            return h(ExpandableTitle, {
                title: row.original.name,
                subtitle: row.original.country?.name || '',
                avatar: row.original.country?.flag,
                avatarSize: 'xl'
            })
        }
    },
    {
        accessorKey: 'category',
        header: 'Catégorie',
        cell: ({ row }) => {
            const isStudent = row.original.category === 'student'
            return h(
                UBadge,
                {
                    class: 'font-bold',
                    variant: isStudent ? 'solid' : 'soft',
                    color: isStudent ? 'primary' : 'neutral'
                },
                () => (isStudent ? "Visa d'Études" : 'Visa Classique')
            )
        }
    },
    {
        accessorKey: 'duration',
        header: 'Durée',
    },
    {
        accessorKey: 'guarantee',
        header: 'Garantie',
        cell: ({ row }) => {
            const color = {
                with: 'success',
                without: 'error',
                half: 'warning'
            }[row.getValue('guarantee')]
            const guaranteeType = {
                with: 'Totale',
                without: 'Sans',
                half: 'Demi'
            }[row.getValue('guarantee')]
            return h(UBadge, { class: 'capitalize font-bold', variant: 'soft', color }, () => guaranteeType)
        }
    },
    {
        accessorKey: 'purchase_price',
        header: "Prix d'achat",
    },
    {
        accessorKey: 'troveseek_commission',
        header: 'Part TroveSeek (B2C / B2B)',
        cell: ({ row }) => {
            const b2c = Number(row.original.troveseek_commission || 0)
            const b2b = Number(row.original.troveseek_commission_b2b || 0)
            return h('div', { class: 'flex flex-col text-xs' }, [
                h('span', { class: 'font-bold text-primary' }, `B2C: ${b2c.toLocaleString('fr-FR')} DZD`),
                h('span', { class: 'font-semibold text-emerald-600 dark:text-emerald-400' }, `B2B: ${b2b.toLocaleString('fr-FR')} DZD`),
            ])
        }
    },
    {
        accessorKey: 'available',
        header: 'Disponibilité',
        cell: ({ row }) => {
            const color = {
                true: 'success',
                false: 'error',
            }[row.getValue('available')]
            const availabilityType = {
                true: 'Disponible',
                false: 'Non disponible',
            }[row.getValue('available')]
            return h(UBadge, { class: 'capitalize font-bold', variant: 'soft', color }, () => availabilityType)
        }
    },
    {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
            return h(
                'div',
                { class: 'flex gap-3 items-center' },
                [
                    h(
                        UIcon,
                        {
                            name: 'i-material-symbols-edit-square-outline-rounded',
                            size: '19',
                            class: 'cursor-pointer text-primary hover:text-primary/70 transition-colors',
                            title: "Modifier l'offre",
                            onClick: () => { getOffer(row.original.id) }
                        },
                    ),
                    h(
                        UIcon,
                        {
                            name: 'i-material-symbols-delete-outline',
                            size: '19',
                            class: 'cursor-pointer text-red-500 hover:text-red-700 transition-colors',
                            title: "Supprimer l'offre",
                            onClick: () => { promptDeleteOffer(row.original) }
                        },
                    ),
                ]
            )
        }
    },
]

const pagination = ref({
    pageIndex: undefined,
    pageSize: undefined,
    totalItems: undefined,
    totalPages: undefined
})
const data = ref([])
const countries = ref([])
const country = ref(null)
const providers = ref([])
const provider = ref(null)
const loading = ref(false)
const action = ref(null)

const search = ref('')
const searchDebounce = refDebounced(search, 250)
const searchCountry = ref('')
const searchProvider = ref('')

onMounted(() => {
    getOffers(1)
    getCountries()
    getProviders()
})

const addDocument = () => {
    const trimmed = typeof newDocument.value === 'string' ? newDocument.value.trim() : ''
    if (trimmed) {
        offer.value.documents.push(trimmed)
        newDocument.value = null
    }
}
const removeDocument = (index) => {
    offer.value.documents.splice(index, 1)
}

const getCountries = async () => {
    countries.value = []
    sendApi(`/admin/countries?per_page=100&is_visa=1&search=${encodeURIComponent(searchCountry.value || '')}`, null, 'GET').then(response => {
        (response?.data?.data || []).forEach(c => {
            countries.value.push({
                label: c.country,
                value: c.id,
                avatar: { src: c.flag }
            })
        })
    })
}

const getProviders = async () => {
    providers.value = []
    sendApi(`/admin/providers?per_page=50&search=${encodeURIComponent(searchProvider.value || '')}`, null, 'GET').then(response => {
        (response?.data || []).forEach(p => {
            providers.value.push({
                label: p.name,
                value: p.id,
            })
        })
    })
}

const getOffers = async (page = 1) => {
    const pageNum = typeof page === 'number' ? page : 1
    loading.value = true
    try {
        const params = new URLSearchParams()
        params.set('page', String(pageNum))
        params.set('per_page', '10')
        if (search.value?.trim()) {
            params.set('search', search.value.trim())
        }
        if (categoryFilter.value && categoryFilter.value !== 'all') {
            params.set('category', categoryFilter.value)
        }
        const response = await sendApi(`/admin/visa/offers?${params.toString()}`, null, 'GET')
        data.value = response?.data?.data || []
        if (response?.pagination) {
            pagination.value = {
                pageIndex: (response.pagination.current_page || 1) - 1,
                pageSize: response.pagination.per_page || 10,
                totalItems: response.pagination.total_items || 0,
                totalPages: response.pagination.total_pages || 1
            }
        }
    } finally {
        loading.value = false
    }
}

const getOffer = async (id) => {
    action.value = 'Modifier'
    open.value = true
    loading.value = true
    offer.value = defaultOffer()
    try {
        const response = await sendApi(`/admin/visa/offers/${id}`, null, 'GET')
        const d = response?.data
        if (d) {
            offer.value.id = d.id
            offer.value.country_id = d.country?.id ?? null
            offer.value.offer_name = d.name
            offer.value.category = d.category || 'standard'
            offer.value.bio = d.bio || ''
            offer.value.duration = d.duration
            offer.value.available = Boolean(d.available)
            offer.value.guarantee = d.guarantee
            offer.value.purchase_price = d.purchase_price
            offer.value.b2b_price = d.business_price
            offer.value.b2c_price = d.individual_price
            offer.value.troveseek_commission = d.troveseek_commission ?? 0
            offer.value.troveseek_commission_b2b = d.troveseek_commission_b2b ?? 0
            offer.value.documents = (d.documents || []).map(doc => doc.name || doc)
            country.value = d.country ? {
                label: d.country.name,
                value: d.country.id,
                avatar: { src: d.country.flag }
            } : null
            offer.value.provider_id = d.provider?.value ?? null
            provider.value = d.provider || null
        }
    } finally {
        loading.value = false
    }
}

const addOffer = async () => {
    if (country.value?.value) offer.value.country_id = country.value.value
    if (provider.value?.value) offer.value.provider_id = provider.value.value
    loading.value = true
    try {
        await sendApi('/admin/visa/offers/add', offer.value, 'POST')
        await getOffers(1)
        open.value = false
    } finally {
        loading.value = false
    }
}

const updateOffer = async (id) => {
    if (country.value?.value) offer.value.country_id = country.value.value
    if (provider.value?.value) offer.value.provider_id = provider.value.value
    loading.value = true
    try {
        await sendApi(`/admin/visa/offers/${id}/update`, offer.value, 'PUT')
        await getOffers((pagination.value.pageIndex ?? 0) + 1)
        open.value = false
    } finally {
        loading.value = false
    }
}

const deleteModalOpen = ref(false)
const offerToDelete = ref(null)
const deletingOffer = ref(false)

const promptDeleteOffer = (rowOffer) => {
    offerToDelete.value = rowOffer
    deleteModalOpen.value = true
}

const confirmDeleteOffer = async () => {
    if (!offerToDelete.value?.id) return
    deletingOffer.value = true
    try {
        const res = await sendApi(`/admin/visa/offers/${offerToDelete.value.id}/delete`, null, 'DELETE')
        useToast().add({
            title: 'Offre supprimée',
            description: res?.message || "L'offre a été supprimée avec succès",
            color: 'success'
        })
        deleteModalOpen.value = false
        offerToDelete.value = null
        const currentPage = (pagination.value.pageIndex ?? 0) + 1
        const nextPage = data.value.length <= 1 && currentPage > 1 ? currentPage - 1 : currentPage
        await getOffers(nextPage)
    } catch (err) {
        useToast().add({
            title: 'Erreur',
            description: err?.response?.data?.message || "Impossible de supprimer l'offre",
            color: 'error'
        })
    } finally {
        deletingOffer.value = false
    }
}

const onPageChange = async (page) => {
    await getOffers(page)
}

watch(searchDebounce, () => {
    getOffers(1)
})
watch(categoryFilter, () => {
    getOffers(1)
})
watch(searchCountry, () => {
    getCountries()
})
watch(searchProvider, () => {
    getProviders()
})
</script>

<style scoped>

</style>
