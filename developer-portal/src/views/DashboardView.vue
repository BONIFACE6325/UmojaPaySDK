<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import DashboardLayout from '../layouts/DashboardLayout.vue';
import TransactionList from '../components/TransactionList.vue';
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

const auth = useAuthStore();
const env = useEnvStore();
const apps = ref<Application[]>([]);
const selectedApp = ref<Application | null>(null);
const showCreateModal = ref(false);
const showSettingsModal = ref(false);
const editingApp = ref<Partial<Application>>({ id: undefined, name: '', callback_url: '' });
const toast = ref<{ message: string; type: 'success' | 'error' } | null>(null);

const newApp = ref({
    name: '',
    description: '',
    callback_url: 'http://127.0.0.1:5000/umojapay/webhook'
});

const showSecret = ref<Record<number, boolean>>({});

const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    toast.value = { message, type };
    setTimeout(() => { toast.value = null; }, 3000);
};

const fetchApps = async () => {
    try {
        const res = await axios.get('/auth/apps');
        apps.value = res.data;
        const savedAppId = localStorage.getItem('umojapay_selected_app_id');
        if (apps.value.length > 0) {
            if (savedAppId) {
                const found = apps.value.find(a => a.id === Number(savedAppId));
                selectedApp.value = found ? found : apps.value[0]!
            } else {
                selectedApp.value = apps.value[0]!;
            }
        }
    } catch (e: any) {
        showToast('Failed to fetch apps', 'error');
    }
};
    

const createApp = async () => {
    try {
        await axios.post('/auth/apps', newApp.value);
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
        await axios.delete(`/auth/apps/${id}`);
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
        await axios.patch(`/auth/apps/${editingApp.value.id}`, {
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

onMounted(() => {
    if (auth.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`;
        fetchApps();
    }
});

watch(() => selectedApp.value?.id, (newId) => {
    if (newId) {
        localStorage.setItem('umojapay_selected_app_id', String(newId));
    }
});
</script>

<template>
    <DashboardLayout>
        <!-- Header Bar: Compact & Integrated -->
        <header class="h-16 bg-white dark:bg-[#1a1a1a] border-b border-black/5 dark:border-white/5 px-8 flex items-center justify-between sticky top-0 z-40 shadow-sm shrink-0">
            <div class="flex items-center space-x-2 overflow-x-auto no-scrollbar scroll-smooth flex-1 mr-8">
                <button v-for="app in apps" :key="app.id" 
                        @click="selectedApp = app"
                        :class="`px-4 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 border ${selectedApp?.id === app.id ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/10' : 'bg-white dark:bg-[#222] border-slate-200 dark:border-white/5 text-slate-500 hover:bg-slate-50'}`">
                    <i class="ti ti-apps text-sm"></i>
                    {{ app.name }}
                </button>
                <button @click="showCreateModal = true" class="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-white/5 hover:bg-slate-200 text-slate-500 rounded-lg transition-all">
                    <i class="ti ti-plus font-bold text-xs"></i>
                </button>
            </div>
            <div :class="env.isSandbox ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'" class="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-current/20 flex items-center gap-2">
                <i :class="env.isSandbox ? 'ti ti-flask' : 'ti ti-rocket'"></i>
                {{ env.currentEnv }}
            </div>
        </header>

        <div class="p-8 space-y-8 max-w-6xl mx-auto">
            <!-- Toast -->
            <div v-if="toast" :class="`fixed top-6 right-6 z-[100] px-4 py-3 rounded-xl shadow-xl backdrop-blur-xl transition-all animate-fade-in border ${toast?.type === 'success' ? 'bg-emerald-500/95 border-emerald-400/50' : 'bg-rose-500/95 border-rose-400/50'} text-white font-bold text-xs tracking-wide`">
                {{ toast?.message }}
            </div>

            <div v-if="selectedApp" class="animate-fade-in space-y-8">
                <!-- App Info Header: More Compact -->
                <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 bg-white dark:bg-[#1a1a1a] p-8 rounded-2xl border border-black/5 dark:border-white/5 shadow-sm">
                    <div class="space-y-1 flex-1">
                        <div class="flex items-center gap-2">
                            <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{{ selectedApp.name }}</h1>
                            <button @click="openSettings(selectedApp)" class="p-1.5 text-slate-400 hover:text-emerald-600 transition-colors">
                                <i class="ti ti-settings text-xl"></i>
                            </button>
                        </div>
                        <p class="text-sm text-slate-500 dark:text-slate-400 font-medium">{{ selectedApp.description }}</p>
                    </div>

                    <div class="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                        <div class="flex-1 sm:w-64">
                            <label class="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Public Key (App ID)</label>
                            <div class="flex items-center justify-between bg-slate-50 dark:bg-white/5 px-3 py-2 rounded-xl border border-black/5">
                                <code class="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 truncate mr-3">{{ selectedApp.api_key }}</code>
                                <button @click="copyToClipboard(selectedApp.api_key, 'App ID')" class="text-slate-300 hover:text-emerald-600 transition-colors"><i class="ti ti-copy text-sm"></i></button>
                            </div>
                        </div>
                        <div class="flex-1 sm:w-64">
                            <label class="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Private Key (Secret)</label>
                            <div class="flex items-center justify-between bg-slate-50 dark:bg-white/5 px-3 py-2 rounded-xl border border-black/5">
                                <code class="text-[11px] font-mono text-blue-600 dark:text-blue-400 truncate mr-3">{{ showSecret[selectedApp.id] ? selectedApp.api_secret : '••••••••••••••••' }}</code>
                                <div class="flex items-center space-x-2">
                                    <button @click="showSecret[selectedApp.id] = !showSecret[selectedApp.id]" class="text-slate-300 hover:text-slate-600 transition-colors"><i class="ti text-sm" :class="showSecret[selectedApp.id] ? 'ti-eye-off' : 'ti-eye'"></i></button>
                                    <button @click="copyToClipboard(selectedApp.api_secret, 'App Secret')" class="text-slate-300 hover:text-blue-600 transition-colors"><i class="ti ti-copy text-sm"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Testing Lab CTA: Better Integration -->
                <div class="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-[#222] dark:to-[#111] rounded-2xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-white/5">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2 mb-1">
                           <span class="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase rounded-md border border-emerald-500/20">Recommended</span>
                           <h3 class="text-xl font-black text-white">Interactive Testing Playground</h3>
                        </div>
                        <p class="text-slate-200 dark:text-slate-300 text-sm font-medium">Test your USSD Push and Webhooks for <span class="text-white font-bold">{{ selectedApp.name }}</span> in a simulated environment.</p>
                    </div>
                    <router-link to="/lab" class="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-emerald-600/20">Launch Testing Lab</router-link>
                </div>

                <!-- Transaction Logs: Clean Grid -->
                <div class="space-y-4">
                    <div class="flex items-center justify-between px-1">
                        <h3 class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Live Activity Stream
                        </h3>
                        <button @click="fetchApps" class="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline">Refresh</button>
                    </div>
                    <div class="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-black/5 dark:border-white/5 shadow-sm overflow-hidden">
                        <TransactionList :apiKey="selectedApp.api_key" :apiSecret="selectedApp.api_secret" />
                    </div>
                </div>
            </div>

            <!-- Empty State: Refined -->
            <div v-if="apps.length === 0" class="h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
                <div class="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center text-4xl animate-bounce">
                    <i class="ti ti-folder-plus text-slate-300"></i>
                </div>
                <div class="space-y-1">
                    <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight">No Applications Yet</h2>
                    <p class="text-sm text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto leading-relaxed">Initialize your first workspace to generate API credentials and start building.</p>
                </div>
                <button @click="showCreateModal = true" class="px-8 py-4 bg-emerald-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-600/20 hover:scale-105 transition-all">Create New App</button>
            </div>
        </div>

        <!-- Create App Modal: Refined -->
        <div v-if="showCreateModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[200] p-6 animate-fade-in">
            <div class="bg-white dark:bg-[#1a1a1a] p-10 rounded-[2rem] w-full max-w-lg shadow-2xl border border-black/5 relative">
                <h3 class="text-2xl font-black text-slate-900 dark:text-white mb-1">New Workspace</h3>
                <p class="text-sm text-slate-500 dark:text-slate-400 font-medium mb-8">Set up your project credentials.</p>
                <form @submit.prevent="createApp" class="space-y-5">
                    <div class="space-y-1.5">
                        <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">App Name</label>
                        <input v-model="newApp.name" placeholder="e.g. My Online Store" class="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 outline-none focus:border-emerald-500/50 font-bold text-slate-900 dark:text-white text-sm" required />
                    </div>
                    <div class="space-y-1.5">
                        <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                        <textarea v-model="newApp.description" placeholder="Briefly describe this app" class="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 outline-none focus:border-emerald-500/50 font-medium text-slate-900 dark:text-white text-sm h-28" required></textarea>
                    </div>
                    <div class="flex justify-end gap-6 pt-4 items-center">
                        <button type="button" @click="showCreateModal = false" class="font-bold text-slate-400 text-[11px] uppercase tracking-widest hover:text-slate-600">Cancel</button>
                        <button type="submit" class="px-8 py-3.5 bg-emerald-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-600/10 hover:bg-emerald-500">Create Workspace</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Settings Modal: Refined -->
        <div v-if="showSettingsModal" class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[200] p-6 animate-fade-in">
            <div class="bg-white dark:bg-[#1a1a1a] p-10 rounded-[2rem] w-full max-w-lg shadow-2xl border border-black/5 relative">
                <div class="mb-8">
                    <h3 class="text-2xl font-black text-slate-900 dark:text-white">Workspace Settings</h3>
                    <p class="text-slate-500 dark:text-slate-400 text-sm font-medium">Manage your configuration and status.</p>
                </div>
                <form @submit.prevent="updateApp" class="space-y-6">
                    <div class="space-y-1.5">
                        <label class="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Webhook URL</label>
                        <input v-model="editingApp.callback_url" placeholder="https://your-api.com/webhook" class="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 font-mono text-[13px] outline-none focus:border-blue-500/50 text-slate-900 dark:text-white" required />
                    </div>
                    <div class="flex justify-between items-center pt-6 border-t border-black/5 mt-4">
                         <button type="button" @click="deleteApp(editingApp.id!)" class="text-[9px] font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest flex items-center gap-2">
                             <i class="ti ti-trash text-sm"></i>
                             Delete App
                         </button>
                         <div class="flex gap-4 items-center">
                             <button type="button" @click="showSettingsModal = false" class="font-bold text-slate-400 text-[11px] uppercase tracking-widest">Discard</button>
                             <button type="submit" class="px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg">Save Changes</button>
                         </div>
                    </div>
                </form>
            </div>
        </div>
    </DashboardLayout>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
