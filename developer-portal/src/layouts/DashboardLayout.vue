<script setup lang="ts">
import { ref, watch } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useEnvStore } from '../stores/env';
import { useRouter, useRoute } from 'vue-router';

const auth = useAuthStore();
const env = useEnvStore();
const router = useRouter();
const route = useRoute();
const showLiveWarning = ref(false);
const showDocsLinks = ref(route.path.startsWith('/docs'));

watch(() => route.path, (newPath) => {
    if (newPath.startsWith('/docs')) {
        showDocsLinks.value = true;
    }
});

const docsSections = [
  { id: 'section3', title: 'Introduction', icon: '✨' },
  { id: 'section4', title: 'How it Works', icon: '⚙️' },
  { id: 'section5', title: 'Prerequisites', icon: '📋' },
  { id: 'section6', title: 'Installation', icon: '📦' },
  { id: 'section7', title: 'First Payment', icon: '🚀' },
  { id: 'section8', title: 'Providers', icon: '🔌' },
  { id: 'section9', title: 'Lifecycle', icon: '🔄' },
  { id: 'section10', title: 'Callbacks', icon: '🔔' },
  { id: 'section11', title: 'Errors', icon: '⚠️' },
  { id: 'section12', title: 'Production', icon: '💎' },
  { id: 'section13', title: 'TypeScript', icon: '📘' },
  { id: 'section14', title: 'Structure', icon: '📂' },
  { id: 'section15', title: 'Security', icon: '🔒' },
  { id: 'section16', title: 'FAQ', icon: '❓' },
  { id: 'section17', title: 'Path', icon: '🛤️' },
  { id: 'section18', title: 'Summary', icon: '📝' },
];

const handleLiveModeSwitch = () => {
    if (env.isSandbox) {
        // Switching from sandbox to live - show warning
        showLiveWarning.value = true;
    } else {
        // Already in live mode, do nothing
    }
};

const confirmLiveMode = () => {
    env.setEnv('live');
    showLiveWarning.value = false;
};

const cancelLiveMode = () => {
    showLiveWarning.value = false;
};

const handleLogout = () => {
    auth.logout();
    router.push('/login');
};

const getInitials = (user: any) => {
    if (!user || !user.email) return '??';
    return user.email.substring(0, 2).toUpperCase();
};
</script>

<template>
  <div class="min-h-screen transition-colors duration-300 font-outfit selection:bg-purple-500 selection:text-white bg-white text-slate-900">
    
    <!-- Sidebar -->
    <aside class="fixed inset-y-0 left-0 w-64 border-r border-slate-200 bg-slate-50 hidden md:flex flex-col z-20 transition-colors">
      <div class="px-6 py-8">
        <h1 class="text-2xl font-black tracking-tighter flex items-center space-x-1">
          <span class="text-slate-900">UmojaPay</span>
          <span :class="env.isLive ? 'text-emerald-500' : 'text-blue-500'">.js</span>
        </h1>
        <p class="text-[10px] text-slate-500 mt-1 uppercase tracking-[0.2em] font-black opacity-80">Developer Portal</p>
      </div>

      <!-- Environment Switcher -->
      <div class="px-4 mb-6">
        <div class="p-1 rounded-xl flex items-center transition-all duration-500 bg-slate-200/50 border border-slate-300/50">
            <button 
                @click="env.setEnv('sandbox')"
                class="flex-1 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2"
                :class="env.isSandbox ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:text-slate-900'">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.628.288a11 11 0 01-4.79 1.258A1 1 0 016 15.228V5a1 1 0 011.667-.746l4.492 4.093c.189.172.483.172.672 0l4.492-4.093A1 1 0 0119 5v10.228a1 1 0 01-.572.9z"></path></svg>
                <span>Sandbox</span>
            </button>
            <button 
                @click="handleLiveModeSwitch"
                class="flex-1 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2"
                :class="env.isLive ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-500 hover:text-slate-900'">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                <span>Live Mode</span>
            </button>
        </div>
      </div>

      <nav class="flex-1 px-4 space-y-2 mt-4 overflow-y-auto no-scrollbar">
        <router-link to="/dashboard" 
             class="flex items-center space-x-3 px-4 py-3 rounded-xl transition-all border"
             :class="$route.path === '/dashboard' ? 'bg-emerald-600/10 text-emerald-600 border-emerald-600/20 shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-emerald-600 border-transparent'">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
          <span class="font-bold uppercase text-[11px] tracking-widest">Overview</span>
        </router-link>

        <div class="space-y-1">
            <router-link to="/docs" 
                class="flex items-center justify-between px-4 py-3 rounded-xl transition-all border group"
                :class="$route.path.startsWith('/docs') ? 'bg-blue-600/10 text-blue-600 border-blue-600/20 shadow-sm' : 'text-slate-500 hover:bg-slate-100 border-transparent'">
                <div class="flex items-center space-x-3">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                    <span class="font-bold uppercase text-[11px] tracking-widest">Documentation</span>
                </div>
                <button @click.prevent="showDocsLinks = !showDocsLinks" class="p-1 hover:bg-blue-500/10 rounded-lg transition-transform" :class="showDocsLinks ? 'rotate-180' : ''">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 9l-7 7-7-7"></path></svg>
                </button>
            </router-link>
            
            <!-- Quick Sub-links if on docs or toggled -->
            <div v-if="showDocsLinks" class="ml-10 space-y-1 pt-1 border-l-2 border-slate-100 pl-4 animate-fade-in">
                <router-link v-for="s in docsSections" 
                   :key="s.id"
                   :to="'/docs#' + s.id" 
                   class="block text-[10px] py-1.5 text-slate-500 hover:text-blue-600 transition-colors font-black uppercase tracking-wider flex items-center space-x-2">
                    <span class="opacity-50 group-hover:opacity-100">{{ s.icon }}</span>
                    <span>{{ s.title }}</span>
                </router-link>
            </div>
        </div>

        <a href="#" class="flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-gray-100/50 hover:text-purple-600 transition-all border border-transparent">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
          <span class="font-medium">Transactions</span>
        </a>
      </nav>

      <div class="p-6 border-t border-slate-200 shrink-0 space-y-4">
        <!-- Profile -->
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-500/20">
            {{ getInitials(auth.user) }}
          </div>
          <div class="truncate">
            <p class="text-sm font-bold truncate text-slate-900">{{ auth.user?.organization || 'Developer' }}</p>
            <p class="text-[10px] text-slate-500 truncate font-bold uppercase tracking-widest">{{ auth.user?.email }}</p>
          </div>
        </div>
        
        <!-- Controls -->
        <div class="flex items-center justify-end pt-2">
            <button @click="handleLogout" class="flex items-center space-x-2 text-xs font-bold text-red-500 hover:text-red-400 p-2 rounded-lg hover:bg-red-500/10 transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                <span>LOGOUT</span>
            </button>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="md:ml-64 p-8">
      <header class="mb-10 flex justify-between items-center">
        <div>
          <h2 class="text-3xl font-black tracking-tight text-slate-900">System Overview</h2>
          <p class="text-slate-500 mt-1 font-bold uppercase tracking-widest text-[10px]">Monitoring your API performance and integrations</p>
        </div>
        <div class="flex items-center space-x-4">
           <!-- Status Indicator -->
           <div class="flex items-center space-x-3 px-5 py-2.5 rounded-2xl border bg-white shadow-sm transition-all duration-500"
                :class="env.isLive ? 'border-emerald-500/20' : 'border-blue-500/20'">
             <div class="flex flex-col text-right">
                <span class="text-[10px] uppercase font-black tracking-widest leading-none text-slate-400">{{ env.currentEnv }}</span>
                <span class="text-xs font-black" :class="env.isLive ? 'text-emerald-600' : 'text-blue-600'">{{ env.isLive ? 'Production Active' : 'Sandbox Ready' }}</span>
             </div>
             <span class="w-2.5 h-2.5 rounded-full animate-pulse" :class="env.isLive ? 'bg-emerald-500' : 'bg-blue-500'"></span>
           </div>
        </div>
      </header>

      <slot></slot>
    </main>

    <!-- Live Mode Warning Modal -->
    <div v-if="showLiveWarning" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in p-4">
      <div class="bg-white border border-emerald-500/20 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl animate-fade-in relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
        
        <!-- Warning Icon -->
        <div class="flex justify-center mb-6">
          <div class="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center">
            <svg class="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
          </div>
        </div>

        <!-- Title -->
        <h3 class="text-2xl font-black text-center text-slate-900 mb-3">🚀 Live Mode Warning</h3>
        
        <!-- Message -->
        <div class="space-y-4 mb-10">
          <p class="text-sm text-slate-500 text-center leading-relaxed font-bold">
            You are about to switch to <span class="text-emerald-600">Live Mode</span>. This means:
          </p>
          
          <div class="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 space-y-3">
            <div class="flex items-start space-x-3">
              <svg class="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <p class="text-xs text-emerald-700 font-black uppercase tracking-widest">Real money will be processed</p>
            </div>
            <div class="flex items-start space-x-3">
              <svg class="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              <p class="text-xs text-emerald-700 font-black uppercase tracking-widest">Actual charges made to customers</p>
            </div>
            <div class="flex items-start space-x-3">
              <svg class="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <p class="text-xs text-emerald-700 font-black uppercase tracking-widest">Production ClickPesa credentials required</p>
            </div>
          </div>

          <p class="text-[10px] text-slate-400 text-center italic font-bold">
            Make sure your system has been thoroughly tested in <span class="text-blue-600">Sandbox Mode</span> before proceeding.
          </p>
        </div>

        <!-- Actions -->
        <div class="flex flex-col space-y-3">
          <button 
            @click="confirmLiveMode"
            class="w-full px-6 py-4 rounded-2xl font-black text-sm bg-emerald-600 text-white hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-500/20 uppercase tracking-widest">
            I Understand, Proceed
          </button>
          <button 
            @click="cancelLiveMode"
            class="w-full px-6 py-4 rounded-2xl font-black text-sm bg-slate-50 text-slate-400 hover:text-slate-900 transition-all uppercase tracking-widest">
            Go Back
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.animate-blob {
    opacity: 0.1;
}
.font-outfit {
    font-family: 'Outfit', sans-serif;
}
.font-inter {
    font-family: 'Inter', sans-serif;
}
</style>
