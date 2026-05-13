import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import axios from 'axios';


axios.defaults.baseURL = 'http://localhost:4001';

export const useAuthStore = defineStore('auth', () => {
    const token = ref(localStorage.getItem('token') || '');
    const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));

    const isAuthenticated = computed(() => !!token.value);

    const login = async (credentials: any) => {
        try {
            const response = await axios.post('/auth/login', credentials);
            token.value = response.data.token;
            user.value = response.data.developer;

            localStorage.setItem('token', token.value);
            localStorage.setItem('user', JSON.stringify(user.value));

            axios.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
        } catch (error) {
            throw error;
        }
    };

    const register = async (data: any) => {
        try {
            await axios.post('/auth/register', data);
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        token.value = '';
        user.value = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
    };

    if (token.value) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
    }

    return { token, user, isAuthenticated, login, register, logout };
});
