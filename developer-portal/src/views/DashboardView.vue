<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import DashboardLayout from '../layouts/DashboardLayout.vue';
import PaymentForm from '../components/PaymentForm.vue';
import TransactionList from '../components/TransactionList.vue';
import CodeEditor from '../components/CodeEditor.vue';
import { useAuthStore } from '../stores/auth';
import { useEnvStore } from '../stores/env';

interface Application {
    id: number;
    name: string;
    description: string;
    api_key: string;
    api_secret: string;
    callback_url: string;
}

interface Toast {
    message: string;
    type: 'success' | 'error';
}

const auth = useAuthStore();
const env = useEnvStore();
const apps = ref<Application[]>([]);
const selectedApp = ref<Application | null>(null);
const showCreateModal = ref(false);
const showSettingsModal = ref(false);
const editingApp = ref<Partial<Application>>({ id: undefined, name: '', callback_url: '' });
const toast = ref<Toast | null>(null);

const newApp = ref({
    name: '',
    description: '',
    callback_url: 'http://127.0.0.1:5000/umojapay/webhook'
});

const paymentForm = ref({
    phone: '255754000000',
    amount: 1000,
    currency: 'TZS',
    cpClientId: localStorage.getItem('cp_client_id') || '',
    cpApiKey: localStorage.getItem('cp_api_key') || ''
});

const showSecret = ref<Record<number, boolean>>({});

const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    toast.value = { message, type };
    setTimeout(() => {
        toast.value = null;
    }, 3000);
};

const fetchApps = async () => {
    try {
        const res = await axios.get('http://127.0.0.1:4000/auth/apps');
        apps.value = res.data;
        if (apps.value.length > 0 && !selectedApp.value) {
            selectedApp.value = apps.value[0] || null;
        }
    } catch (e: any) {
        showToast('Failed to fetch apps', 'error');
    }
};

const createApp = async () => {
    try {
        await axios.post('http://127.0.0.1:4000/auth/apps', newApp.value);
        showCreateModal.value = false;
        newApp.value = { name: '', description: '', callback_url: 'http://127.0.0.1:5000/umojapay/webhook' };
        fetchApps();
        showToast('App created successfully');
    } catch (e: any) {
        showToast('Failed to create app', 'error');
    }
};

const deleteApp = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    try {
        await axios.delete(`http://127.0.0.1:4000/auth/apps/${id}`);
        if (selectedApp.value?.id === id) selectedApp.value = null;
        fetchApps();
        showToast('App deleted successfully');
    } catch (e: any) {
        showToast('Failed to delete app', 'error');
    }
};

const openSettings = (app: Application) => {
    editingApp.value = { ...app };
    showSettingsModal.value = true;
};

const updateApp = async () => {
    if (!editingApp.value.id) return;
    try {
        await axios.patch(`http://127.0.0.1:4000/auth/apps/${editingApp.value.id}`, {
            callback_url: editingApp.value.callback_url
        });
        showSettingsModal.value = false;
        showToast('Webhook updated successfully');
        fetchApps();
    } catch (e: any) {
        showToast('Failed to update app', 'error');
    }
};

const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard`);
};

const paymentParams = computed(() => {
    // We always use the selected app's keys so the backend knows which app's transactions to show.
    // The 'environment' parameter sent by the components will handle the Live/Sandbox filtering.
    return {
        apiKey: selectedApp.value?.api_key || '',
        apiSecret: selectedApp.value?.api_secret || '',
        phone: paymentForm.value.phone,
        amount: paymentForm.value.amount,
        currency: paymentForm.value.currency,
        cpClientId: paymentForm.value.cpClientId,
        cpApiKey: paymentForm.value.cpApiKey
    };
});

onMounted(() => {
    if (auth.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`;
        fetchApps();
    }
});

watch(() => env.currentEnv, () => {
    selectedApp.value = null;
    fetchApps();
});
</script>

<template>
    <DashboardLayout>
        <div class="min-h-screen bg-slate-50 relative">
            <!-- Toast Notification -->
            <div v-if="toast" :class="`fixed top-8 right-8 z-[100] p-5 rounded-[1.5rem] shadow-2xl backdrop-blur-xl transition-all animate-fade-in border ${toast?.type === 'success' ? 'bg-emerald-500/90 border-emerald-400/50' : 'bg-rose-500/90 border-rose-400/50'} text-white shadow-2xl font-black uppercase text-xs`">
                {{ toast?.message }}
            </div>

            <!-- Top App Tabs & Navigation Bar -->
            <div class="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm">
                <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div class="flex items-center space-x-2 overflow-x-auto no-scrollbar scroll-smooth flex-1 mr-8">
                        <button v-for="app in apps" :key="app.id" 
                                @click="selectedApp = app"
                                :class="`px-6 py-2.5 rounded-[1.25rem] text-xs font-black transition-all whitespace-nowrap ${selectedApp?.id === app.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`">
                            {{ app.name }}
                        </button>
                        <button @click="showCreateModal = true" class="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-400 rounded-full transition-all">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4"></path></svg>
                        </button>
                    </div>
                    
                    <div class="flex items-center space-x-4">
                        <div class="flex items-center bg-slate-100 p-1 rounded-2xl">
                            <button @click="env.toggleEnv()" :class="`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!env.isLive ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`">Sandbox</button>
                            <button @click="env.toggleEnv()" :class="`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${env.isLive ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400'}`">Live</button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="max-w-7xl mx-auto px-6 py-12 space-y-12">
                <!-- App Identity & Settings Header -->
                <div v-if="selectedApp" class="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 animate-fade-in">
                    <div>
                        <div class="flex items-center space-x-3 mb-2">
                            <h1 class="text-4xl font-black text-slate-900 tracking-tighter">{{ selectedApp.name }}</h1>
                            <button @click="openSettings(selectedApp)" class="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
                            </button>
                        </div>
                        <p class="text-slate-500 font-medium">{{ selectedApp.description }}</p>
                    </div>
                    <div class="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                        <div class="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex-1 min-w-[280px]">
                            <label class="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Public Key</label>
                            <div class="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl">
                                <code class="text-[10px] font-mono text-blue-600 truncate mr-4">{{ selectedApp.api_key }}</code>
                                <button @click="copyToClipboard(selectedApp.api_key, 'Public Key')" class="text-slate-300 hover:text-blue-600"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg></button>
                            </div>
                        </div>
                        <div class="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex-1 min-w-[280px]">
                            <label class="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Secret Key</label>
                            <div class="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl">
                                <code class="text-[10px] font-mono text-emerald-600 truncate mr-4">{{ showSecret[selectedApp.id] ? selectedApp.api_secret : '••••••••••••••••••••' }}</code>
                                <div class="flex items-center space-x-2">
                                    <button @click="showSecret[selectedApp.id] = !showSecret[selectedApp.id]" class="text-slate-300 hover:text-slate-600"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg></button>
                                    <button @click="copyToClipboard(selectedApp.api_secret, 'Secret Key')" class="text-slate-300 hover:text-emerald-600"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Playground Area: Simulator & Code Explorer -->
                <div v-if="selectedApp" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch animate-fade-in animation-delay-200">
                    <!-- Left: Simulator Form (40% width) -->
                    <div class="lg:col-span-5 flex flex-col space-y-4">
                        <div class="flex items-center justify-between px-2">
                            <h3 class="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Terminal Simulator</h3>
                            <span class="text-[10px] font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-lg">Interactive</span>
                        </div>
                        <PaymentForm 
                            class="flex-1"
                            v-model:phone="paymentForm.phone"
                            v-model:amount="paymentForm.amount"
                            v-model:currency="paymentForm.currency"
                            v-model:cpClientId="paymentForm.cpClientId"
                            v-model:cpApiKey="paymentForm.cpApiKey"
                            :apiKey="paymentParams.apiKey" 
                            :apiSecret="paymentParams.apiSecret" 
                            @onSuccess="fetchApps" 
                        />
                    </div>

                    <!-- Right: Multi-language Code Explorer (60% width) -->
                    <div class="lg:col-span-7 flex flex-col space-y-4">
                        <div class="flex items-center justify-between px-2">
                            <h3 class="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Integration Snippets</h3>
                            <div class="flex items-center space-x-2">
                                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span class="text-[10px] font-bold text-slate-400 uppercase">Live Preview</span>
                            </div>
                        </div>
                        <div class="flex-1">
                             <CodeEditor 
                                class="h-full"
                                v-model:phone="paymentForm.phone"
                                v-model:amount="paymentForm.amount"
                                v-model:cpClientId="paymentForm.cpClientId"
                                v-model:cpApiKey="paymentForm.cpApiKey"
                                :apiKey="paymentParams.apiKey"
                                :apiSecret="paymentParams.apiSecret"
                            />
                        </div>
                    </div>
                </div>

                <!-- Transactions History: Full Width -->
                <div v-if="selectedApp" class="space-y-6 pt-12 animate-fade-in animation-delay-400">
                    <div class="flex items-center justify-between px-2">
                        <h3 class="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Real-time Transaction Feed</h3>
                        <button @click="fetchApps" class="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest">Refresh logs</button>
                    </div>
                    <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                        <TransactionList :apiKey="paymentParams.apiKey" :apiSecret="paymentParams.apiSecret" />
                    </div>
                </div>

                <!-- Empty State -->
                <div v-if="apps.length === 0" class="h-[600px] flex flex-col items-center justify-center text-center p-12">
                    <div class="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-8 text-4xl animate-bounce">📁</div>
                    <h2 class="text-2xl font-black text-slate-900 mb-3">No Application Yet</h2>
                    <p class="text-slate-500 font-medium max-w-sm mx-auto mb-8">Register your first application to get your API credentials and start testing.</p>
                    <button @click="showCreateModal = true" class="px-10 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-600/20">Launch First App</button>
                </div>
            </div>

            <!-- Modals -->
            <!-- Create App Modal -->
            <div v-if="showCreateModal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[200] p-4">
                <div class="bg-white p-12 rounded-[3rem] w-full max-w-lg shadow-2xl relative overflow-hidden animate-scale-in">
                    <div class="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
                    <h3 class="text-3xl font-black text-slate-900 mb-2">New Workspace</h3>
                    <p class="text-slate-500 font-medium mb-8">Initialize your project credentials.</p>
                    <form @submit.prevent="createApp" class="space-y-6">
                        <input v-model="newApp.name" placeholder="App Name" class="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 outline-none focus:ring-4 focus:ring-blue-500/10 font-bold" required />
                        <textarea v-model="newApp.description" placeholder="Brief description" class="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 outline-none focus:ring-4 focus:ring-blue-500/10 font-medium h-32" required></textarea>
                        <div class="flex justify-end space-x-6 pt-4">
                            <button type="button" @click="showCreateModal = false" class="font-black text-slate-400">Cancel</button>
                            <button type="submit" class="px-10 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-600/20">Create App</button>
                        </div>
                    </form>
                </div>
            </div>

            <!-- Settings Modal -->
            <div v-if="showSettingsModal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[200] p-4">
                <div class="bg-white p-12 rounded-[3rem] w-full max-w-lg shadow-2xl relative overflow-hidden animate-scale-in">
                    <div class="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
                    <div class="flex justify-between items-start mb-8">
                        <h3 class="text-3xl font-black text-slate-900">Configuration</h3>
                        <button @click="showSettingsModal = false" class="text-slate-400 hover:text-slate-900"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                    </div>
                    <form @submit.prevent="updateApp" class="space-y-8">
                        <div class="space-y-2">
                            <label class="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Webhook URL</label>
                            <input v-model="editingApp.callback_url" placeholder="https://..." class="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 font-mono text-sm outline-none focus:ring-4 focus:ring-emerald-500/10" required />
                        </div>
                        <div class="flex justify-between items-center pt-4">
                             <button type="button" @click="deleteApp(editingApp.id!)" class="text-xs font-black text-rose-500 hover:text-rose-600 transition-colors flex items-center">
                                 <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                 Delete Application
                             </button>
                             <div class="flex space-x-6">
                                 <button type="button" @click="showSettingsModal = false" class="font-black text-slate-400">Discard</button>
                                 <button type="submit" class="px-10 py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-xl shadow-emerald-600/20">Save Webhook</button>
                             </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </DashboardLayout>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.4s ease-out; }
.animate-scale-in { animation: scaleIn 0.3s ease-out; }
.animation-delay-200 { animation-delay: 0.2s; }
.animation-delay-400 { animation-delay: 0.4s; }

@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }

.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
