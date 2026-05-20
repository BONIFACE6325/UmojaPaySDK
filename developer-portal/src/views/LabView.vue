<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../stores/auth';
import { useEnvStore } from '../stores/env';
import PaymentForm from '../components/PaymentForm.vue';
import TransactionList from '../components/TransactionList.vue';
import CodeEditor from '../components/CodeEditor.vue';

const auth = useAuthStore();
const env = useEnvStore();
const apps = ref<any[]>([]);
const selectedApp = ref<any>(null);
const showLiveWarning = ref(false);
const toast = ref<{ message: string; type: 'success' | 'error' } | null>(null);

const handleLogout = () => {
    auth.logout();
    window.location.href = '/login';
};

const paymentForm = ref({
    phone: '',
    amount: 0,
    currency: 'TZS',
    cpClientId: localStorage.getItem('cp_client_id') || 'IDhVQhSpW1EEpUe8d9co4vo6Jlvk1wD7',
    cpApiKey: localStorage.getItem('cp_api_key') || 'SKWpdLjsDIIBxG2pCTpYRKq55144PStwak0xw8WPzY'
});

const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    toast.value = { message, type };
    setTimeout(() => { toast.value = null; }, 3000);
};

const fetchApps = async () => {
    try {
        const res = await axios.get('/auth/apps');
        apps.value = res.data;
        if (apps.value.length > 0 && !selectedApp.value) {
            selectedApp.value = apps.value[0];
        }
    } catch (e) {
        showToast('Failed to fetch apps', 'error');
    }
};

const handleEnvToggle = () => {
    if (!env.isLive) {
        showLiveWarning.value = true;
    } else {
        env.setEnv('sandbox');
    }
};

const confirmLive = () => {
    env.setEnv('live');
    showLiveWarning.value = false;
};

onMounted(() => {
    if (auth.isAuthenticated) {
        fetchApps();
    }
});

watch(() => env.currentEnv, () => {
    fetchApps();
});
</script>

<template>
  <div class="lab-view min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0c] flex">
    <!-- Sidebar -->
    <aside class="sidebar w-[260px] bg-white dark:bg-[#111114] border-r border-black/5 dark:border-white/5 flex flex-col fixed h-screen z-30 shadow-sm">
      <div class="sidebar-header p-8 border-b border-black/5 dark:border-white/5">
        <div class="flex items-center gap-3 mb-1">
          <div class="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-black text-sm">U</div>
          <h1 class="text-base font-black text-slate-900 dark:text-white tracking-tight">UmojaPay</h1>
        </div>
        <p class="text-[9px] text-slate-400 font-black uppercase tracking-widest">Lab Portal</p>
      </div>

      <nav class="flex-1 overflow-y-auto p-4 space-y-1">
        <router-link to="/dashboard" class="group flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-black uppercase tracking-wider text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
          <i class="ti ti-layout-dashboard text-lg group-hover:text-emerald-500"></i> Dashboard
        </router-link>
        <router-link to="/docs" class="group flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-black uppercase tracking-wider text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
          <i class="ti ti-book text-lg group-hover:text-emerald-500"></i> Documentation
        </router-link>
        <router-link to="/lab" class="flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <i class="ti ti-flask text-lg"></i> Testing Lab
        </router-link>
      </nav>

      <div class="p-6 border-t border-black/5 dark:border-white/5">
         <div class="bg-slate-50 dark:bg-white/5 p-4 rounded-xl">
            <p class="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Target App</p>
            <div v-if="selectedApp" class="flex items-center gap-3">
               <div class="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                  <i class="ti ti-apps"></i>
               </div>
               <div class="truncate">
                  <p class="text-[11px] font-black text-slate-900 dark:text-white truncate uppercase">{{ selectedApp.name }}</p>
                  <p class="text-[9px] text-slate-500 font-mono truncate">{{ selectedApp.api_key.substring(0, 8) }}...</p>
               </div>
            </div>
         </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 ml-[260px] flex flex-col h-screen">
      <!-- Top Header -->
      <header class="h-20 bg-white dark:bg-[#111114] border-b border-black/5 dark:border-white/5 px-10 flex items-center justify-between shrink-0 z-20">
        <div class="flex items-center gap-4">
           <h2 class="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-3">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Flow Simulator
           </h2>
        </div>

        <div class="flex items-center gap-6">
            <div class="flex bg-slate-50 dark:bg-[#1a1a1e] p-1 rounded-xl border border-black/5 dark:border-white/5">
                <button 
                  @click="env.setEnv('sandbox')"
                  :class="env.isSandbox ? 'bg-white dark:bg-[#111114] text-emerald-500 shadow-sm border border-black/5 dark:border-white/5' : 'text-slate-400'"
                  class="px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Sandbox
                </button>
                <button 
                  @click="handleEnvToggle"
                  :class="env.isLive ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400'"
                  class="px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Live
                </button>
            </div>
            <button @click="handleLogout" class="p-2.5 text-slate-400 hover:text-rose-500 transition-all" title="Logout">
               <i class="ti ti-logout text-lg"></i>
            </button>
        </div>
      </header>

      <!-- Interactive Playground Container -->
      <div class="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-[#0a0a0c] p-10 custom-scrollbar">
          <div v-if="selectedApp" class="max-w-7xl mx-auto space-y-10">
              <!-- Grid for Simulator and Editor -->
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <!-- Terminal Side -->
                  <div class="lg:col-span-5 h-full">
                      <PaymentForm 
                          v-model:apiKey="selectedApp.api_key"
                          v-model:apiSecret="selectedApp.api_secret"
                          v-model:phone="paymentForm.phone"
                          v-model:amount="paymentForm.amount"
                          v-model:currency="paymentForm.currency"
                          v-model:cpClientId="paymentForm.cpClientId"
                          v-model:cpApiKey="paymentForm.cpApiKey"
                      />
                  </div>
                  <!-- Editor Side -->
                  <div class="lg:col-span-7 h-full">
                      <CodeEditor 
                          :api-key="selectedApp.api_key"
                          :api-secret="selectedApp.api_secret"
                          v-model:phone="paymentForm.phone"
                          v-model:amount="paymentForm.amount"
                          v-model:currency="paymentForm.currency"
                          v-model:cpClientId="paymentForm.cpClientId"
                          v-model:cpApiKey="paymentForm.cpApiKey"
                      />
                  </div>
              </div>

              <!-- Activity Stream -->
              <div class="space-y-4">
                <div class="flex items-center gap-2 px-1">
                    <i class="ti ti-history text-emerald-500 text-lg"></i>
                    <h3 class="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Live Transaction Stream</h3>
                </div>
                <TransactionList 
                    :api-key="selectedApp.api_key"
                    :api-secret="selectedApp.api_secret"
                />
              </div>
          </div>

          <!-- Loading State -->
          <div v-else class="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-80">
             <i class="ti ti-loader-2 text-4xl text-emerald-500 animate-spin"></i>
             <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Initializing Test Environment...</p>
          </div>
      </div>
    </main>

    <!-- LIVE MODE WARNING MODAL -->
    <div v-if="showLiveWarning" class="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
       <div class="bg-white dark:bg-[#111114] max-w-md w-full rounded-2xl p-10 shadow-2xl border border-white/5 space-y-6 text-center">
          <div class="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto text-emerald-500">
             <i class="ti ti-shield-check text-3xl"></i>
          </div>
          <div class="space-y-2">
             <h3 class="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Enter Live Production?</h3>
             <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Transactions in Live Mode use real credentials and real money. Ensure your ClickPesa API keys are valid.
             </p>
          </div>
          <div class="flex gap-3 pt-2">
             <button @click="showLiveWarning = false" class="flex-1 py-3.5 bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white rounded-xl font-black text-[10px] uppercase tracking-widest">Back</button>
             <button @click="confirmLive" class="flex-1 py-3.5 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-600/20">Proceed</button>
          </div>
       </div>
    </div>
  </div>
</template>

<style scoped>
.lab-view { font-family: 'Inter', sans-serif; }
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
.dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); }
.animate-fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
</style>
