import { defineStore } from "pinia";
export const useAuthStore = defineStore('auth',{
    state:()=>({
        User:{},
        Authorization:{},
        hydrated:false
    }),
    persist: true,
    getters: {
        isAdmin: (state) => state.User?.role === 'admin' || (Array.isArray(state.User?.roles) && state.User.roles.some(r => (typeof r === 'string' ? r : r.name) === 'admin')),
        isStudentVisaAdmin: (state) => state.User?.role === 'student_visa_admin' || (Array.isArray(state.User?.roles) && state.User.roles.some(r => (typeof r === 'string' ? r : r.name) === 'student_visa_admin')),
        canAccessAdminPanel: (state) => {
            const role = state.User?.role
            if (role === 'admin' || role === 'student_visa_admin') return true
            if (Array.isArray(state.User?.roles)) {
                return state.User.roles.some(r => ['admin', 'student_visa_admin'].includes(typeof r === 'string' ? r : r?.name))
            }
            return false
        },
        isBusiness: (state) => {
            const r = (state.User?.role || '').toString().toLowerCase()
            if (['business', 'b2b', 'client_b2b'].includes(r)) return true
            if (Array.isArray(state.User?.roles)) {
                return state.User.roles.some(role => ['business', 'b2b', 'client_b2b'].includes((typeof role === 'string' ? role : role?.name || '').toLowerCase()))
            }
            return false
        },
        isLoggedIn: (state) => !!state.Authorization?.token,
    },
    actions:{
        async login(data){
            try {
                const response = await sendApi('/auth/login', data, 'POST')
                if (!response) {
                    return { success: false }
                }

                // Check if account requires email verification code
                if (response?.requires_verification || response?.status === 'unverified') {
                    return { 
                        requiresVerification: true, 
                        email: response.email || data.email,
                        message: response.message 
                    }
                }

                if (!response.user || !response.authorization) {
                    return { success: false }
                }

                this.User = response.user
                this.Authorization = response.authorization 
                
                if (this.User.role === 'admin') {
                    navigateTo('/x8dj29msk')
                } else if (this.User.role === 'student_visa_admin') {
                    navigateTo('/v1p2l3m4k')
                } else {
                    navigateTo('/')
                }
                return { success: true }
            } catch (err) {
                // Handle 403 = email not verified
                const responseData = err?.data || err?.response?.data || err
                if (responseData?.requires_verification || responseData?.status === 'unverified') {
                    return { 
                        requiresVerification: true, 
                        email: responseData.email || data.email,
                        message: responseData.message 
                    }
                }
                throw err
            }
        },

        async register(data){
            try {
                const response = await sendApi('/auth/register', data, 'POST')
                
                // Check if registration requires email verification
                if (response?.requires_verification) {
                    return { 
                        requiresVerification: true, 
                        email: response.email,
                        message: response.message 
                    }
                }
                
                // If no verification needed (shouldn't happen but handle gracefully)
                this.User = response.user
                this.Authorization = response.authorization 
                navigateTo('/')
                return { success: true }
            } catch (err) {
                throw err
            }
        },

        async verifyEmail(email, code) {
            const response = await sendApi('/auth/verify-email', { email, code }, 'POST')
            if (!response || !response.user) {
                throw new Error(response?.message || 'Code de confirmation invalide ou expiré.')
            }
            this.User = response.user
            this.Authorization = response.authorization
            
            if (this.User.role === 'admin') {
                navigateTo('/x8dj29msk')
            } else if (this.User.role === 'student_visa_admin') {
                navigateTo('/v1p2l3m4k')
            } else {
                navigateTo('/')
            }
            return response
        },

        async resendVerification(email) {
            const response = await sendApi('/auth/resend-verification', { email }, 'POST')
            return response
        },

        async forgotPassword(data){
            const response = await sendApi('/auth/forget-password', data, 'POST')
            return response
        },

        async verifyResetCode(email, code) {
            const response = await sendApi('/auth/verify-reset-code', { email, code }, 'POST'
            )
            return response
        },

        async resetPassword(email, code, password, password_confirmation) {
            const response = await sendApi('/auth/reset-password', { 
                email, code, password, password_confirmation 
            }, 'POST')
            return response
        },

        /**
         * Refresh authStore.User from server — call after updating profile/margins
         * so that computed values like businessMarkup reflect the latest DB values.
         */
        async refreshUser() {
            try {
                const role = this.User?.role
                // Choose correct profile endpoint based on role
                const endpoint = (role === 'admin' || role === 'student_visa_admin')
                    ? '/admin/profile' 
                    : '/profile'
                const response = await sendApi(endpoint, null, 'GET', { silent: true })
                // Profile endpoints return { data: UserResource }
                const freshUser = response?.data || response
                if (freshUser && freshUser.id) {
                    // Merge fresh data into User, preserving any fields not in profile response
                    this.User = { ...this.User, ...freshUser }
                }
            } catch (err) {
                console.error('refreshUser failed:', err)
            }
        },

        async logout(){
            const response = await sendApi('/auth/logout',null,'POST')
            this.User = {};
            this.Authorization = {};
            localStorage.clear('auth');
            navigateTo('/auth/login')
        }
    }
})