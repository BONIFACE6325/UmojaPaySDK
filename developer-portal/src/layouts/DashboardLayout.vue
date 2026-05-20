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
const showLiveWarning = ref(false);

watch(() => route.path, (newPath) => {
    if (newPath.startsWith('/docs')) {
        showDocsLinks.value = true;
    }
}, { immediate: true });

const handleLogout = () => {
    auth.logout();
    window.location.href = '/login';
};

const handleEnvToggle = (target: 'sandbox' | 'live') => {
    if (target === 'live' && !env.isLive) {
        showLiveWarning.value = true;
    } else {
        env.setEnv(target);
        if (route.path === '/docs') {
            router.push('/lab');
        }
    }
};

const confirmLive = () => {
    env.setEnv('live');
    showLiveWarning.value = false;
    if (route.path === '/docs') {
        router.push('/lab');
    }
};

const getInitials = (user: any) => {
    if (!user || !user.email) return '??';
    return user.email.substring(0, 2).toUpperCase();
};
</script>

<template>
  <div class="min-h-screen bg-[#f1f3f5] dark:bg-[#0f0f0f] flex">
    
    <!-- Unified Sidebar -->
    <aside class="sidebar w-[260px] bg-white dark:bg-[#1a1a1a] border-r border-black/5 dark:border-white/5 flex flex-col fixed h-screen z-30 shadow-xl transition-all">
      <div class="sidebar-header p-6 border-b border-black/5 dark:border-white/5">
        <div class="flex items-center gap-3 mb-2" @click="router.push('/')" style="cursor: pointer">
          <div class="w-9 h-9 bg-gradient-to-br from-[#1D9E75] to-[#0F6E56] rounded-lg flex items-center justify-center text-white font-bold text-lg">U</div>
          <h1 class="text-lg font-bold text-slate-900 dark:text-white">UmojaPay</h1>
        </div>
        <p class="text-[10px] text-slate-500 font-bold uppercase tracking-[0.1em]">Developer Platform</p>
      </div>

      <!-- Env Switcher -->
      <div class="p-4 border-b border-black/5 dark:border-white/5">
        <div class="bg-slate-100 dark:bg-[#2d2d2d] p-1 rounded-lg flex gap-1">
          <button 
            @click="handleEnvToggle('sandbox')"
            class="flex-1 py-1.5 rounded-md text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all"
            :class="env.isSandbox ? 'bg-white dark:bg-[#1a1a1a] text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'"
          >
            <i class="ti ti-flask text-sm"></i> Sandbox
          </button>
          <button 
            @click="handleEnvToggle('live')"
            class="flex-1 py-1.5 rounded-md text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all"
            :class="env.isLive ? 'bg-white dark:bg-[#1a1a1a] text-emerald-600 shadow-sm' : 'text-slate-500'"
          >
            <i class="ti ti-rocket text-sm"></i> Live
          </button>
        </div>
      </div>

      <nav class="flex-1 overflow-y-auto p-4 space-y-1">
        <router-link to="/dashboard" 
             class="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all"
             :class="route.path === '/dashboard' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 border-l-4 border-emerald-500 font-bold' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5'">
          <i class="ti ti-layout-dashboard text-xl"></i>
          <span>Dashboard</span>
        </router-link>

        <router-link to="/docs" 
             class="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all"
             :class="route.path === '/docs' ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 border-l-4 border-blue-500 font-bold' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5'">
          <i class="ti ti-book text-xl"></i>
          <span>Documentation</span>
        </router-link>

        <router-link to="/lab" 
             class="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all"
             :class="route.path === '/lab' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 border-l-4 border-emerald-500 font-bold' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5'">
          <i class="ti ti-flask text-xl"></i>
          <span>Testing Lab</span>
        </router-link>
      </nav>

      <div class="p-6 border-t border-black/5 dark:border-white/5 bg-slate-50 dark:bg-white/5">
        <div class="flex items-center space-x-3 mb-4">
          <div class="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center font-bold text-white shadow-lg text-xs">
            {{ getInitials(auth.user) }}
          </div>
          <div class="truncate">
            <p class="text-xs font-bold truncate text-slate-900 dark:text-white">{{ auth.user?.organization || 'Developer' }}</p>
            <p class="text-[9px] text-slate-500 truncate font-bold uppercase tracking-widest">{{ auth.user?.email }}</p>
          </div>
        </div>
        <button @click="handleLogout" class="w-full flex items-center justify-center space-x-2 text-[10px] font-black text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 py-2 rounded-lg transition-colors uppercase tracking-widest">
            <span>Logout</span>
        </button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 ml-[260px] flex flex-col min-h-screen">
       <slot></slot>
    </div>

    <!-- Live Warning Modal (Unified across layout) -->
    <div v-if="showLiveWarning" class="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
       <div class="bg-white dark:bg-[#1a1a1a] max-w-lg w-full rounded-[3rem] p-10 shadow-2xl border border-white/5 space-y-8 text-center relative overflow-hidden">
          <div class="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
          
          <div class="w-20 h-20 bg-emerald-50 dark:bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto text-emerald-600">
             <i class="ti ti-shield-check text-4xl"></i>
          </div>

          <div class="space-y-3">
             <h3 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Production Access</h3>
             <p class="text-slate-500 dark:text-slate-400 font-medium leading-relaxed px-4">
                You are about to switch to the **Live Environment**. All actions performed here will use real production credentials. Ensure your callback URLs are configured for production.
             </p>
          </div>

          <div class="grid grid-cols-2 gap-4 pt-4">
             <button @click="showLiveWarning = false" class="px-8 py-4 bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
             <button @click="confirmLive" class="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all">Enter Live Mode</button>
          </div>
       </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
</style>
