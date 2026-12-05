import { useAuthStore } from "#imports"

export default defineNuxtRouteMiddleware((to, from) => {
    const authStore = useAuthStore();
    const token = authStore.Authorization?.token;
    const user = authStore.User;

    // Admin pages (obfuscated hashes)
    const adminHashes = [
        '/gfljgan5465ds',
        '/t7r8v9s0k',
        '/x8dj29msk',
        '/p9q8w7e6r',
        '/c1m2n3b4v',
        '/v0o9i8u7y',
        '/v1p2l3m4k',
        '/o0m9r8a7o',
        '/o1m2r3a4o',
        '/v0o9y8a7o',
        '/v1o2y3a4o',
        '/b2n3m4k5l',
        '/c2c3p4p5',
        '/s3t4t5i6n',
        '/h0t1e2l3s'
    ];

    // Strict allowlist for student_visa_admin: ONLY Student Visa Orders (no offers, no other admin pages)
    const studentVisaAdminAllowedHashes = ['/v1p2l3m4k'];

    // Client/User protected pages (require login)
    // Note: /payment is public so guest users can complete payment confirmation without an account
    const isClientPage = to.path.startsWith('/client') || to.path === '/profile';
    const isAdminPage = adminHashes.includes(to.path) || to.path.startsWith('/admin');
    const isAuthPage = to.path.startsWith('/auth');

    const isSuperAdmin = user?.role === 'admin';
    const isStudentVisaAdmin = user?.role === 'student_visa_admin';

    // 1. If trying to access a protected page without a token -> Redirect to login
    if ((isClientPage || isAdminPage) && !token) {
        return navigateTo('/auth/login');
    }

    // 2. If logged in and trying to access Auth pages (login/register) -> Redirect to appropriate dashboard
    if (token && isAuthPage) {
        if (isSuperAdmin) {
            return navigateTo('/x8dj29msk'); // Main admin dashboard
        }
        if (isStudentVisaAdmin) {
            return navigateTo('/v1p2l3m4k'); // Student Visa Orders only
        }
        return navigateTo('/profile');
    }

    // 3. Enforce strict RBAC on admin pages
    if (isAdminPage && token) {
        if (isSuperAdmin) {
            return;
        }
        if (isStudentVisaAdmin) {
            if (!studentVisaAdminAllowedHashes.includes(to.path)) {
                return navigateTo('/v1p2l3m4k');
            }
            return;
        }
        return navigateTo('/');
    }
});
