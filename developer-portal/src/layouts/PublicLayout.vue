<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

import ThemeSwitcher from '../components/ThemeSwitcher.vue';

const router = useRouter();
const auth = useAuthStore();
</script>

<template>
  <div class="min-h-screen bg-white dark:bg-[#0a0a0c] text-slate-900 dark:text-white font-inter selection:bg-emerald-500 selection:text-white transition-colors duration-500">
    <!-- Public Navbar -->
    <nav class="fixed top-0 left-0 right-0 z-50 border-b border-slate-100 dark:border-white/5 bg-white/80 dark:bg-[#0a0a0c]/80 backdrop-blur-xl transition-colors duration-500">
      <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div class="flex items-center space-x-3 group cursor-pointer" @click="router.push('/')">
          <div class="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-all duration-500">
             <span class="text-xl font-black italic text-white font-poppins">U</span>
          </div>
          <span class="text-2xl font-black tracking-tighter font-poppins text-slate-900 dark:text-white">UmojaPay</span>
        </div>

        <div class="hidden md:flex items-center space-x-10 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
          <router-link to="/docs" class="hover:text-emerald-500 transition-colors" active-class="text-emerald-500">Documentation</router-link>
          <a href="#" class="hover:text-emerald-500 transition-colors">Pricing</a>
        </div>

        <div class="flex items-center space-x-6">
          <ThemeSwitcher />
          <div class="h-6 w-[1px] bg-slate-200 dark:bg-white/10"></div>
          <template v-if="!auth.isAuthenticated">
            <router-link to="/login" class="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">Login</router-link>
            <router-link to="/register" class="px-8 py-3 bg-emerald-500 text-white rounded-full text-xs font-black uppercase tracking-[0.2em] hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/10">Initialize Access</router-link>
          </template>
          <template v-else>
            <router-link to="/dashboard" class="px-8 py-3 border border-emerald-500/20 text-emerald-500 rounded-full text-xs font-black uppercase tracking-[0.2em] hover:bg-emerald-500/10 transition-all">Go to Dashboard</router-link>
          </template>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="pt-20">
      <slot></slot>
    </main>

    <!-- Public Footer -->
    <footer class="py-16 border-t border-slate-100 bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] text-center">
        <div class="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
            <div class="flex items-center space-x-4 mb-8 md:mb-0">
                <span class="text-emerald-500 italic">UmojaPay Infrastructure</span>
                <span>&copy; 2026 Production Rails</span>
            </div>
            <div class="flex space-x-8 italic font-bold">
                <a href="#" class="hover:text-emerald-500 transition-colors">Status</a>
                <a href="#" class="hover:text-emerald-500 transition-colors">Security</a>
                <a href="#" class="hover:text-emerald-500 transition-colors">Privacy</a>
            </div>
        </div>
    </footer>
  </div>
</template>
