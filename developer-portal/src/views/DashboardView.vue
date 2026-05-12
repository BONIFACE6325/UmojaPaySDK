<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import axios from 'axios';
import DashboardLayout from '../layouts/DashboardLayout.vue';
import PaymentForm from '../components/PaymentForm.vue';
import TransactionList from '../components/TransactionList.vue';
import CodeEditor from '../components/CodeEditor.vue';
import { useAuthStore } from '../stores/auth';
import { useEnvStore } from '../stores/env';

const env = useEnvStore();

const apps = ref<any[]>([]);
const selectedApp = ref<any>(null);

const showCreateModal = ref(false);
const newApp = ref({ name: '', description: '', callbackUrl: 'http://localhost:3000/callback' }); // default callback mock
const auth = useAuthStore();

// Configure Axios for this view
axios.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`;

// Shared Payment Form State (for sync between Form and Code Editor)
const paymentForm = ref({
    phone: '255754000000',
    amount: 1000,
    currency: 'TZS',
    cpClientId: localStorage.getItem('cp_client_id') || '',
    cpApiKey: localStorage.getItem('cp_api_key') || ''
});

// Toast Logic
const toast = ref<{ message: string, type: 'success' | 'error' } | null>(null);
const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    toast.value = { message, type };
    setTimeout(() => {
        toast.value = null;
    }, 5000);
};

const fetchApps = async () => {
    try {
        const res = await axios.get('http://127.0.0.1:4000/auth/apps');
        console.log('[Dashboard] Apps fetched:', res.data);
        apps.value = res.data;
        // Auto-select first app if none selected
        if (apps.value.length > 0 && !selectedApp.value) {
            selectedApp.value = apps.value[0];
        }
    } catch (e: any) {
        console.error('[Dashboard] Fetch Apps Failed:', e);
        console.error('[Dashboard] Error Response:', e.response?.data);
        console.error('[Dashboard] Error Status:', e.response?.status);
        showToast(`Failed to fetch apps: ${e.response?.data?.error || e.message}`, 'error');
    }
};

const createApp = async () => {
    try {
        await axios.post('http://127.0.0.1:4000/auth/apps', newApp.value);
        showCreateModal.value = false;
        showToast('App created successfully!');
        await fetchApps();
    } catch (e) {
        showToast('Failed to create app', 'error');
    }
};

const deleteApp = async (id: number) => {
    if (!confirm('Are you sure you want to delete this app? All associated transactions will be permanently deleted.')) return;
    try {
        await axios.delete(`http://127.0.0.1:4000/auth/apps/${id}`);
        if (selectedApp.value?.id === id) selectedApp.value = null;
        showToast('App deleted successfully!');
        await fetchApps();
    } catch (e) {
        showToast('Failed to delete app', 'error');
    }
};

const updateApp = async () => {
    if (!selectedApp.value) return;
    try {
        await axios.patch(`http://127.0.0.1:4000/auth/apps/${selectedApp.value.id}`, {
            callback_url: selectedApp.value.callback_url
        });
        showToast('Settings updated successfully!');
        await fetchApps();
    } catch (e) {
        showToast('Failed to update settings', 'error');
    }
};

const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied!`);
};

const showSecret = ref<Record<number, boolean>>({});

// Environment specific parameters
// Environment specific parameters (Computed credentials, reactive inputs)
const paymentParams = computed(() => {
    const isLive = env.isLive;
    return {
        apiKey: isLive ? 'tzp_live_90c38006ec49c81b808306e1c7f93faa' : (selectedApp.value?.api_key || ''),
        apiSecret: isLive ? '7210d3086634df5ce4f3e52f285cb360f68898a66dfd4d4b67c17e7023c265c4' : (selectedApp.value?.api_secret || ''),
        phone: paymentForm.value.phone,
        amount: paymentForm.value.amount,
        currency: paymentForm.value.currency,
        cpClientId: paymentForm.value.cpClientId,
        cpApiKey: paymentForm.value.cpApiKey
    };
});

onMounted(async () => {
    if (auth.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`;
    }
    await fetchApps();
    // Default select first app
    if (apps.value.length > 0 && !selectedApp.value) {
        selectedApp.value = apps.value[0];
    }
});

// Watch for environment changes to refresh data
watch(() => env.currentEnv, async () => {
    console.log('[Dashboard] Environment changed to:', env.currentEnv);
    selectedApp.value = null; // Reset selection
    await fetchApps();
    
    // Reset phone if switching environments for better demo feel
    if (env.isLive) {
        paymentForm.value.phone = '255624061115';
    } else {
        paymentForm.value.phone = '255700000000';
    }
});

// Auto-normalize phone number (0 -> 255) live
watch(() => paymentForm.value.phone, (newVal) => {
    if (newVal.startsWith('0')) {
        paymentForm.value.phone = '255' + newVal.substring(1);
    }
});
const confirmEnvChange = async () => {
    const targetMode = env.isSandbox ? 'live' : 'sandbox';
    
    if (targetMode === 'live') {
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
    
    env.toggleEnv();
    window.location.reload();
};
</script>

<template>
  <DashboardLayout :key="$route.path">
    <!-- Toast Notification -->
    <Transition name="toast">
        <div v-if="toast" 
             class="fixed top-6 right-6 z-50 px-6 py-3 rounded-lg shadow-2xl border text-sm font-medium flex items-center space-x-3"
             :class="toast.type === 'success' ? 'bg-emerald-50 text-white border-emerald-600' : 'bg-red-50 text-red-600 border-red-200'">
            <div class="w-2 h-2 rounded-full animate-pulse" 
                 :class="toast.type === 'success' ? 'bg-white' : 'bg-red-500'"></div>
            <span>{{ toast.message }}</span>
        </div>
    </Transition>

    <!-- Header Actions -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
      <div>
         <h2 class="text-3xl font-black tracking-tight text-slate-900 flex items-center gap-3">
            <span v-if="env.isSandbox" class="text-blue-600">Sandbox Applications</span>
            <span v-else class="text-emerald-600">Production Terminal</span>
            <span class="text-[10px] px-3 py-1 rounded-full uppercase tracking-widest border" :class="env.isLive ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-blue-500/10 text-blue-600 border-blue-500/20'">
               {{ env.currentEnv }} active
            </span>
         </h2>
         <p class="text-slate-500 text-sm font-medium mt-1">
            {{ env.isLive ? 'Manage real-money USSD settlements via ClickPesa Gateway.' : 'Manage test credentials and simulate API requests.' }}
         </p>
      </div>

      <div class="flex items-center gap-4">
          <!-- Emergency Toggle (Plan B) -->
          <button @click="confirmEnvChange()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 transition-all">
             Switch to {{ env.isLive ? 'Sandbox' : 'Live' }}
          </button>
          
          <button v-if="env.isSandbox" @click="showCreateModal = true" 
                  class="flex items-center space-x-2 px-6 py-3 rounded-2xl font-black text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-500/20 transition-all">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4"></path></svg>
            <span>New Project</span>
          </button>
      </div>
    </div>

     <!-- Project List (Only in Sandbox) -->
     <div v-if="env.isSandbox" class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12 animate-fade-in">
       <div v-for="app in apps" :key="app.id" 
            @click="selectedApp = app"
            class="group p-6 rounded-3xl border transition-all duration-500 relative overflow-hidden cursor-pointer"
            :class="selectedApp?.id === app.id 
                ? 'bg-blue-500/5 border-blue-500/40 shadow-2xl shadow-blue-500/10'
                : 'bg-white border-slate-100 hover:border-slate-300 shadow-sm'">
            
            <div v-if="selectedApp?.id === app.id" class="absolute top-0 right-0 p-3">
                <div class="w-2 h-2 rounded-full animate-ping bg-blue-500"></div>
            </div>

            <div class="flex justify-between items-start">
               <div>
                  <h3 class="font-black text-xl tracking-tight" :class="selectedApp?.id === app.id ? 'text-slate-900' : 'text-slate-700'">{{ app.name }}</h3>
                  <p class="text-sm text-slate-500 mt-1 font-medium">{{ app.description }}</p>
               </div>
               <div class="flex items-center space-x-3">
                 <span class="px-3 py-1 bg-blue-500/10 text-blue-600 text-[10px] font-black rounded-full border border-blue-500/20 uppercase tracking-widest">Sandbox</span>
                 <button @click.stop="deleteApp(app.id)" class="text-slate-400 hover:text-red-500 transition-all p-2 rounded-xl hover:bg-red-500/10" title="Delete App">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                 </button>
               </div>
            </div>
            
            <div class="mt-4 space-y-2">
                <div class="bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-mono text-slate-600 flex justify-between items-center group relative shadow-inner">
                    <div class="truncate mr-8">
                        <span class="text-slate-400 select-none">KEY: </span> {{ app.api_key }}
                    </div>
                    <button @click.stop="copyToClipboard(app.api_key, 'API Key')" class="absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white border border-slate-200 p-1 rounded hover:text-emerald-600 shadow-sm">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    </button>
                </div>
                <!-- Only show secret if selected -->
                <div v-if="selectedApp?.id === app.id" class="bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-mono text-emerald-700/80 flex justify-between items-center group relative shadow-inner">
                    <div class="truncate mr-12">
                        <span class="text-slate-400 select-none">SECRET: </span> 
                        <span v-if="showSecret[app.id]">{{ app.api_secret }}</span>
                        <span v-else>••••••••••••••••••••••�                    <div class="flex items-center space-x-1 absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button @click.stop="openSettings(app)" class="bg-white border border-slate-200 p-1 rounded hover:text-blue-600 shadow-sm title='Settings'">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        </button>
                        <button @click.stop="showSecret[app.id] = !showSecret[app.id]" class="bg-white border border-slate-200 p-1 rounded hover:text-emerald-600 shadow-sm">
                            <svg v-if="showSecret[app.id]" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"></path></svg>
                            <svg v-else class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268-2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                        </button>
                        <button @click.stop="copyToClipboard(app.api_secret, 'API Secret')" class="bg-white border border-slate-200 p-1 rounded hover:text-emerald-600 shadow-sm">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                        </button>
                    </div>
g>
                        </button>
                    </div>
                </div>
            </div>
       </div>

        <!-- Empty State -->
        <div v-if="apps.length === 0" class="col-span-2 text-center py-16 text-slate-500 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200 shadow-inner">
            <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">📁</div>
            <p class="font-bold underline">No applications yet.</p>
            <p class="text-xs uppercase tracking-widest mt-1 opacity-60">Create one to get started.</p>
        </div>
    </div>

    <!-- Settings Modal -->
    <div v-if="showSettingsModal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white p-8 rounded-[2.5rem] w-full max-w-lg border border-slate-100 shadow-2xl relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            
            <div class="flex justify-between items-start mb-8">
                <div>
                    <h3 class="text-2xl font-black text-slate-900">App Settings</h3>
                    <p class="text-slate-500 text-sm font-medium">Configure integration for {{ editingApp?.name }}</p>
                </div>
                <button @click="showSettingsModal = false" class="text-slate-400 hover:text-slate-600">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>

            <form @submit.prevent="updateApp" class="space-y-6">
                <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Webhook / Callback URL</label>
                    <input v-model="editingApp.callback_url" placeholder="https://..." class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all font-mono text-sm" required />
                    <p class="text-[10px] text-slate-400 italic">This URL will receive a POST request whenever a payment is completed.</p>
                </div>
                
                <div class="flex justify-end pt-4 space-x-4">
                    <button type="button" @click="showSettingsModal = false" class="px-6 py-3 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors">Cancel</button>
                    <button type="submit" class="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-sm transition-all shadow-xl shadow-blue-500/20">
                        Update Webhook
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- Testing Sandbox / Live Terminal -->
    <div v-if="selectedApp || env.isLive" class="border-t border-slate-100 pt-12 mt-12">
        <div class="flex items-center space-x-3 mb-8">
            <h2 class="text-2xl font-black tracking-tight text-slate-900">
                <span :class="env.isLive ? 'text-emerald-600' : 'text-blue-600'">{{ env.isLive ? 'Live Terminal' : 'Sandbox Explorer' }}</span>
                <span v-if="!env.isLive" class="text-slate-400 font-medium ml-2">for {{ selectedApp?.name }}</span>
            </h2>
            <span class="text-[10px] font-black px-3 py-1 rounded-full border uppercase tracking-widest"
                  :class="env.isLive ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' : 'bg-blue-500/10 text-blue-600 border-blue-500/30'">
                  Interactive Console
            </span>
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <PaymentForm 
              v-model:phone="paymentForm.phone"
              v-model:amount="paymentForm.amount"
              v-model:currency="paymentForm.currency"
              v-model:cpClientId="paymentForm.cpClientId"
              v-model:cpApiKey="paymentForm.cpApiKey"
              :apiKey="paymentParams.apiKey" 
              :apiSecret="paymentParams.apiSecret" 
            />
            <CodeEditor 
              v-model:phone="paymentForm.phone"
              v-model:amount="paymentForm.amount"
              v-model:cpClientId="paymentForm.cpClientId"
              v-model:cpApiKey="paymentForm.cpApiKey"
              :apiKey="paymentParams.apiKey"
              :apiSecret="paymentParams.apiSecret"
            />
            
            <div class="col-span-1 lg:col-span-2">
                <TransactionList 
                  :apiKey="paymentParams.apiKey" 
                  :apiSecret="paymentParams.apiSecret"
                />
            </div>
        </div>
    </div>

    <!-- Create App Modal -->
    <div v-if="showCreateModal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white p-8 rounded-[2.5rem] w-full max-w-md border border-slate-100 shadow-2xl relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r" :class="env.isLive ? 'from-emerald-500 to-teal-500' : 'from-blue-500 to-cyan-500'"></div>
            
            <h3 class="text-2xl font-black mb-1 text-slate-900">New Project</h3>
            <p class="text-slate-500 text-sm mb-8 font-medium">Create a workspace to start taking payments.</p>

            <form @submit.prevent="createApp" class="space-y-6">
                <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Project Name</label>
                    <input v-model="newApp.name" placeholder="E.g. My Awesome Shop" class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all" required />
                </div>
                <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Brief Description</label>
                    <input v-model="newApp.description" placeholder="What is this app for?" class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all" />
                </div>
                <div class="space-y-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Webhook / Callback URL</label>
                    <input v-model="newApp.callbackUrl" placeholder="https://..." class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all font-mono text-sm" required />
                </div>
                
                <div class="flex justify-end pt-4 space-x-4">
                    <button type="button" @click="showCreateModal = false" class="px-6 py-3 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors">Cancel</button>
                    <button type="submit" 
                            class="px-8 py-3 rounded-2xl font-black text-sm text-white transition-all shadow-xl"
                            :class="env.isLive ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20'">
                        Create Project
                    </button>
                </div>
            </form>
        </div>
    </div>

  </DashboardLayout>
</template>
