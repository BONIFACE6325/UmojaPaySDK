import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

export const useAuthStore = defineStore('auth', () => {
    const token = ref(localStorage.getItem('token') || '');
    const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));

    const isAuthenticated = computed(() => !!token.value);

    const login = async (credentials: any) => {
        try {
            const response = await axios.post('http://localhost:4000/auth/login', credentials);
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
            await axios.post('http://localhost:4000/auth/register', data);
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
