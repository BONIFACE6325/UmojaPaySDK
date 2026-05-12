<script setup lang="ts">
import { ref, watch } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useEnvStore } from '../stores/env';
import { useRouter, useRoute } from 'vue-router';

const auth = useAuthStore();
const env = useEnvStore();
const router = useRouter();
const route = useRoute();
const showDocsLinks = ref(false);

// Using a watch with immediate: true ensures the menu opens automatically on navigation
// but remains a ref so it can be toggled manually by the user
watch(() => route.path, (newPath) => {
    if (newPath.startsWith('/docs')) {
        showDocsLinks.value = true;
    }
}, { immediate: true });

const docsSections = [
  { id: 'section3', title: 'Introduction', icon: '✨' },
  { id: 'section6', title: 'Installation', icon: '📦' },
  { id: 'section7', title: 'First Payment', icon: '🚀' },
  { id: 'section9', title: 'Lifecycle', icon: '🔄' },
  { id: 'section10', title: 'Callbacks', icon: '🔔' },
  { id: 'section12', title: 'Production', icon: '💎' },
  { id: 'section15', title: 'Support', icon: '🔒' },
];

const handleLogout = () => {
    auth.logout();
    router.push('/login');
};

const getInitials = (user: any) => {
    if (!user || !user.email) return '??';
    return user.email.substring(0, 2).toUpperCase();
};

const handleEnvChange = async (mode: 'sandbox' | 'live') => {
    if (mode === 'live' && env.isSandbox) {
        const result = await (window as any).Swal.fire({
            title: 'Switch to Live Mode?',
            text: 'Warning: You are about to enter the production environment. Real money will be deducted for any transactions processed here.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#059669',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Yes, I Understand',
            background: '#ffffff',
            customClass: {
                popup: 'rounded-[2rem]'
            }
        });
        
        if (!result.isConfirmed) return;
    }
    
    env.setEnv(mode);
    window.location.reload();
};
</script>

<template>
  <div class="min-h-screen bg-white font-outfit text-slate-900">
    
    <!-- Sidebar -->
    <aside :key="$route.path" class="fixed inset-y-0 left-0 w-64 border-r border-slate-200 bg-slate-50 hidden md:flex flex-col z-20 transition-colors">
      <div class="px-6 py-8">
        <h1 class="text-2xl font-black tracking-tighter flex items-center space-x-1">
          <span>UmojaPay</span>
          <span :class="env.isLive ? 'text-emerald-500' : 'text-blue-500'">.js</span>
        </h1>
        <p class="text-[10px] text-slate-500 mt-1 uppercase tracking-[0.2em] font-black">Developer Portal</p>
      </div>

      <!-- Environment Switcher (Direct Logic) -->
      <div class="px-4 mb-6">
        <div class="p-1 rounded-xl flex items-center bg-slate-200/50 border border-slate-300/50">
            <button 
                @click="handleEnvChange('sandbox')"
                class="flex-1 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2"
                :class="env.isSandbox ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-900'">
                <span>Sandbox</span>
            </button>
            <button 
                @click="handleEnvChange('live')"
                class="flex-1 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2"
                :class="env.isLive ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-900'">
                <span>Live Mode</span>
            </button>
        </div>
      </div>

      <nav class="flex-1 px-4 space-y-2 mt-4 overflow-y-auto no-scrollbar">
        <router-link to="/dashboard" 
             class="flex items-center space-x-3 px-4 py-3 rounded-xl transition-all border"
             :class="$route.path === '/dashboard' ? 'bg-emerald-600/10 text-emerald-600 border-emerald-600/20' : 'text-slate-500 hover:bg-slate-100 border-transparent'">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
          <span class="font-bold uppercase text-[11px] tracking-widest">Overview</span>
        </router-link>

        <div class="space-y-1">
            <router-link to="/docs" 
                class="flex items-center justify-between px-4 py-3 rounded-xl transition-all border"
                :class="$route.path.startsWith('/docs') ? 'bg-blue-600/10 text-blue-600 border-blue-600/20' : 'text-slate-500 hover:bg-slate-100 border-transparent'">
                <div class="flex items-center space-x-3">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                    <span class="font-bold uppercase text-[11px] tracking-widest">Documentation</span>
                </div>
                <button @click.prevent.stop="showDocsLinks = !showDocsLinks" class="p-1" :class="showDocsLinks ? 'rotate-180' : ''">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 9l-7 7-7-7"></path></svg>
                </button>
            </router-link>
            
            <div v-if="showDocsLinks" class="ml-10 space-y-1 pt-1 border-l-2 border-slate-100 pl-4">
                <router-link v-for="s in docsSections" :key="s.id" :to="'/docs#' + s.id" class="block text-[10px] py-1.5 text-slate-500 hover:text-blue-600 font-black uppercase tracking-wider flex items-center space-x-2">
                    <span>{{ s.icon }}</span>
                    <span>{{ s.title }}</span>
                </router-link>
            </div>
        </div>
      </nav>

      <div class="p-6 border-t border-slate-200 shrink-0">
        <div class="flex items-center space-x-3 mb-4">
          <div class="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center font-bold text-white shadow-lg">
            {{ getInitials(auth.user) }}
          </div>
          <div class="truncate">
            <p class="text-sm font-bold truncate">{{ auth.user?.organization || 'Developer' }}</p>
            <p class="text-[10px] text-slate-500 truncate font-bold uppercase tracking-widest">{{ auth.user?.email }}</p>
          </div>
        </div>
        <button @click="handleLogout" class="w-full flex items-center justify-center space-x-2 text-xs font-bold text-red-500 hover:bg-red-50 py-2 rounded-lg transition-colors">
            <span>LOGOUT</span>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main :key="$route.path" class="md:ml-64 p-8">
      <slot></slot>
    </main>
  </div>
</template>

<style scoped>
.font-outfit { font-family: 'Outfit', sans-serif; }
</style>
