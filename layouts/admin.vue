<template>
    <div class="min-h-screen bg-slate-50/70 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col antialiased transition-colors duration-300">
        <!-- Top Admin Header Bar -->
        <header class="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-2xs h-16 px-4 md:px-6 flex items-center justify-between transition-all duration-300">
            <!-- Left Header: Toggle Button & Breadcrumbs -->
            <div class="flex items-center gap-2.5 sm:gap-4 min-w-0">
                <button 
                    @click="handleToggleSidebar" 
                    class="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                    :title="isCollapsed ? 'Déplier le menu' : 'Réduire le menu'"
                >
                    <UIcon :name="isCollapsed ? 'i-heroicons-bars-3-bottom-left' : 'i-heroicons-bars-3'" class="w-6 h-6" />
                </button>

                <!-- Page Breadcrumb & Title -->
                <div class="flex items-center gap-1.5 sm:gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 min-w-0">
                    <span class="hidden sm:inline text-slate-400 dark:text-slate-500 font-medium">
                        {{ isStudentVisaOnly ? "Espace Visa d'Études" : 'Administration' }}
                    </span>
                    <UIcon name="i-heroicons-chevron-right-20-solid" class="hidden sm:inline w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
                    <span class="font-bold bg-primary/10 text-primary border border-primary/20 px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs uppercase tracking-wider shadow-2xs truncate">
                        {{ currentPageTitle }}
                    </span>
                </div>
            </div>

            <!-- Right Header Actions & Indicators -->
            <div class="flex items-center gap-3">
                <!-- Dark Mode Toggle Button -->
                <DarkModeToggle />

                <!-- Security Session Badge -->
                <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60 text-xs font-semibold">
                    <span class="relative flex h-2 w-2">
                        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span>Session Sécurisée</span>
                </div>

                <!-- Public Site Link Button -->
                <nuxt-link 
                    to="/" 
                    target="_blank"
                    class="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
                >
                    <UIcon name="i-heroicons-arrow-top-right-on-square" class="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <span class="hidden md:inline">Voir le site public</span>
                </nuxt-link>

                <!-- Admin Profile Menu -->
                <div ref="adminMenuRef" class="relative pl-2 border-l border-slate-200 dark:border-slate-800">
                    <button 
                        @click="toggleAdminMenu"
                        type="button"
                        class="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                        :class="showAdminMenu ? 'bg-slate-100 dark:bg-slate-800 ring-2 ring-primary/30' : ''"
                    >
                        <div class="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm border border-primary/20 shadow-2xs shrink-0">
                            {{ userInitial }}
                        </div>
                        <div class="hidden lg:flex flex-col text-left">
                            <span class="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">{{ authStore.User?.name || 'Admin' }}</span>
                            <span class="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{{ roleLabel }}</span>
                        </div>
                        <UIcon 
                            name="i-heroicons-chevron-down-20-solid" 
                            class="w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0"
                            :class="showAdminMenu ? 'rotate-180 text-primary' : ''"
                        />
                    </button>

                    <!-- Dropdown Menu -->
                    <Transition name="admin-dropdown">
                        <div 
                            v-if="showAdminMenu"
                            class="absolute right-0 top-full pt-2 w-64 z-50"
                        >
                            <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl overflow-hidden">
                                <!-- Profile Header -->
                                <div class="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40">
                                    <p class="text-xs font-bold text-slate-900 dark:text-white truncate">{{ authStore.User?.name || roleLabel }}</p>
                                    <p class="text-[11px] text-slate-400 dark:text-slate-500 truncate">{{ authStore.User?.email }}</p>
                                    <div class="mt-2">
                                        <span class="inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-md bg-primary/20 text-primary border border-primary/30 uppercase tracking-wider">
                                            {{ roleLabel }}
                                        </span>
                                    </div>
                                </div>

                                <!-- Actions List -->
                                <div class="p-2 flex flex-col gap-0.5">
                                    <nuxt-link 
                                        to="/profile" 
                                        @click="showAdminMenu = false"
                                        class="flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-primary/10 hover:text-primary rounded-xl transition-colors cursor-pointer"
                                    >
                                        <UIcon name="i-heroicons-user" class="w-4 h-4 text-primary" />
                                        <span>Mon profil</span>
                                    </nuxt-link>

                                    <nuxt-link 
                                        to="/" 
                                        target="_blank"
                                        @click="showAdminMenu = false"
                                        class="flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                                    >
                                        <UIcon name="i-heroicons-arrow-top-right-on-square" class="w-4 h-4 text-slate-400" />
                                        <span>Voir le site public</span>
                                    </nuxt-link>

                                    <div class="my-1 border-t border-slate-100 dark:border-slate-800"></div>

                                    <button 
                                        @click="logoutAdmin"
                                        type="button"
                                        class="flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition-colors cursor-pointer w-full text-left"
                                    >
                                        <UIcon name="i-heroicons-arrow-right-on-rectangle" class="w-4 h-4 text-red-500" />
                                        <span>Déconnexion</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Transition>
                </div>
            </div>
        </header>

        <!-- Main Body Frame: Sidebar + Content -->
        <div class="flex flex-1 items-start min-h-[calc(100vh-64px)] relative">
            <!-- Mobile Backdrop Overlay -->
            <div
                v-if="isMobileOpen"
                class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 md:hidden"
                @click="isMobileOpen = false"
            ></div>

            <!-- Sidebar Shell (Compact w-56 on Desktop, Off-canvas Drawer on Mobile) -->
            <div 
                class="fixed md:sticky top-0 md:top-16 left-0 h-[100dvh] md:h-[calc(100vh-64px)] shrink-0 z-50 md:z-40 transition-all duration-300"
                :class="[
                    isMobileOpen ? 'translate-x-0 w-64 max-w-[82vw]' : '-translate-x-full md:translate-x-0 w-64',
                    isCollapsed ? 'md:w-16' : 'md:w-56'
                ]"
            >
                <SideBar 
                    :is-collapsed="isCollapsed" 
                    @toggle="isMobileOpen = false" 
                    class="w-full h-full"
                />
            </div>

            <!-- Page Workspace Container -->
            <main class="flex-1 w-full p-3 sm:p-5 md:p-6 lg:p-8 min-w-0 transition-all duration-300">
                <div class="w-full max-w-7xl mx-auto">
                    <slot />
                </div>
            </main>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore, useCookie } from '#imports';
import SideBar from '~/components/SideBar.vue';
import DarkModeToggle from '~/components/DarkModeToggle.vue';

const route = useRoute();
const authStore = useAuthStore();

// Sidebar Collapse State (Desktop) & Drawer Open State (Mobile)
const isCollapsed = useCookie('admin_sidebar_collapsed', { default: () => false });
const isMobileOpen = ref(false);

const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
        isMobileOpen.value = !isMobileOpen.value;
    } else {
        isCollapsed.value = !isCollapsed.value;
    }
};

watch(() => route.fullPath, () => {
    isMobileOpen.value = false;
});

const userInitial = computed(() => {
    return authStore.User?.name ? authStore.User.name.charAt(0).toUpperCase() : 'A';
});

const isStudentVisaOnly = computed(() => authStore.isStudentVisaAdmin && !authStore.isAdmin);
const roleLabel = computed(() => (isStudentVisaOnly.value ? "Responsable Visa d'Études" : 'Administrateur'));

// Admin Profile Dropdown State
const showAdminMenu = ref(false);
const adminMenuRef = ref(null);

const toggleAdminMenu = (event) => {
    if (event) event.stopPropagation();
    showAdminMenu.value = !showAdminMenu.value;
};

const handleAdminClickOutside = (event) => {
    if (adminMenuRef.value && !adminMenuRef.value.contains(event.target)) {
        showAdminMenu.value = false;
    }
};

const handleAdminKeyDown = (event) => {
    if (event.key === 'Escape') {
        showAdminMenu.value = false;
    }
};

// Map routes to human readable titles for header breadcrumb
const currentPageTitle = computed(() => {
    const path = route.path;
    if (path.includes('/gfljgan5465ds')) return 'État Global';
    if (path.includes('/t7r8v9s0k')) return 'TroveSeek Production';
    if (path.includes('/b2n3m4k5l')) return 'Bannière';
    if (path.includes('/x8dj29msk')) return 'Utilisateurs';
    if (path.includes('/p9q8w7e6r')) return 'Fournisseurs';
    if (path.includes('/c1m2n3b4v')) return 'Pays';
    if (path.includes('/v0o9i8u7y')) return 'Visa - Offres';
    if (path.includes('/v1p2l3m4k')) return isStudentVisaOnly.value ? "Visa d'Études - Commandes" : 'Visa - Commandes';
    if (path.includes('/o0m9r8a7o')) return 'Omra - Offres';
    if (path.includes('/o1m2r3a4o')) return 'Omra - Commandes';
    if (path.includes('/v0o9y8a7o')) return 'Voyage Organisé - Offres';
    if (path.includes('/v1o2y3a4o')) return 'Voyage Organisé - Commandes';
    if (path.includes('/s3t4t5i6n')) return 'Paramètres CCP';
    if (path.includes('/c2c3p4p5')) return 'Paiements CCP';
    if (path.includes('/h0t1e2l3s') || path.includes('/admin/hotels')) return 'Hôtels (Netstorming)';
    return 'Tableau de bord';
});

// Inactivity Auto-logout (5 minutes)
let timeoutId;
const INACTIVITY_LIMIT = 5 * 60 * 1000; 

const logoutAdmin = () => {
    showAdminMenu.value = false;
    authStore.logout();
};

const resetTimer = () => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(logoutAdmin, INACTIVITY_LIMIT);
};

onMounted(() => {
    resetTimer();
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('mousedown', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('scroll', resetTimer);
    window.addEventListener('touchstart', resetTimer);
    window.addEventListener('click', handleAdminClickOutside);
    window.addEventListener('keydown', handleAdminKeyDown);
});

onUnmounted(() => {
    if (timeoutId) clearTimeout(timeoutId);
    window.removeEventListener('mousemove', resetTimer);
    window.removeEventListener('mousedown', resetTimer);
    window.removeEventListener('keydown', resetTimer);
    window.removeEventListener('scroll', resetTimer);
    window.removeEventListener('touchstart', resetTimer);
    window.removeEventListener('click', handleAdminClickOutside);
    window.removeEventListener('keydown', handleAdminKeyDown);
});
</script>

<style scoped>
/* Dropdown animation */
.admin-dropdown-enter-active {
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.admin-dropdown-leave-active {
    transition: all 0.15s ease-in;
}
.admin-dropdown-enter-from {
    opacity: 0;
    transform: translateY(-8px) scale(0.96);
}
.admin-dropdown-leave-to {
    opacity: 0;
    transform: translateY(-4px) scale(0.98);
}
</style>