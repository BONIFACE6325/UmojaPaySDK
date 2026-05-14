import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import HomeView from '../views/HomeView.vue';
import DashboardView from '../views/DashboardView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import DocsView from '../views/DocsView.vue';
import LabView from '../views/LabView.vue';
const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'home',
            component: HomeView
        },
        {
            path: '/login',
            name: 'login',
            component: LoginView
        },
        {
            path: '/register',
            name: 'register',
            component: RegisterView
        },
        {
            path: '/dashboard',
            name: 'dashboard',
            component: DashboardView,
            meta: { requiresAuth: true }
        },
        {
            path: '/docs',
            name: 'docs',
            component: DocsView,
            meta: { requiresAuth: true }
        },
        {
            path: '/lab',
            name: 'lab',
            component: LabView,
            meta: { requiresAuth: true }
        }
    ]
});

router.beforeEach((to, _from, next) => {
    const auth = useAuthStore();

    // If logged in and going to root, go to docs (onboarding first)
    if (to.path === '/' && auth.isAuthenticated) {
        next('/docs');
        return;
    }

    if (to.meta.requiresAuth && !auth.isAuthenticated) {
        next('/login');
    } else {
        next();
    }
});

export default router;
