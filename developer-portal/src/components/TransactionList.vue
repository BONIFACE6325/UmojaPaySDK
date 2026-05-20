<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import axios from 'axios';
import { useEnvStore } from '../stores/env';

const env = useEnvStore();

const props = defineProps<{
  apiKey: string;
  apiSecret: string;
}>();

interface Transaction {
  reference: string;
  amount: number;
  phone: string;
  provider: string;
  status: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED';
  customer_name?: string;
  isLookingUp?: boolean;
  created_at: string;
}

const transactions = ref<Transaction[]>([]);
const webhookLogs = ref<any[]>([]);
const activeTab = ref<'transactions' | 'webhooks'>('transactions');
const currentPage = ref(1);
const itemsPerPage = 8;
const pollInterval = ref<any>(null);

const fetchTransactions = async () => {
    if(!props.apiKey) return;
    try {
        const response = await axios.get(`/api/transactions?environment=${env.currentEnv}`, {
            headers: { 
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });
        transactions.value = response.data;
        fetchWebhookLogs();

        const hasPlaceholders = transactions.value.some(t => 
            (!t.customer_name && env.isLive) || 
            t.customer_name === 'Awaiting network response...' ||
            t.customer_name === 'TzPay User'
        );

        if (pollInterval.value) clearInterval(pollInterval.value);
        const nextInterval = hasPlaceholders ? 2000 : 10000;
        pollInterval.value = setInterval(fetchTransactions, nextInterval);
    } catch (e: any) {
        console.error("Failed to fetch transactions", e);
    }
};

const fetchWebhookLogs = async () => {
    if(!props.apiKey) return;
    try {
        const response = await axios.get(`/api/webhooks/logs?environment=${env.currentEnv}`, {
            headers: { 
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });
        webhookLogs.value = response.data;
    } catch (e) {
        console.error("Failed to fetch webhook logs", e);
    }
};

const viewLogs = async (reference: string) => {
    try {
        const res = await axios.get(`/api/transactions/${reference}/logs`, {
            headers: { 
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });
        const rawLogs = res.data;
        
        let html = `<div class="bg-[#0f172a] rounded-2xl p-6 font-mono text-[12px] text-left max-h-[70vh] overflow-y-auto custom-scrollbar border border-white/10 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">`;
            
        rawLogs.forEach((log: any, index: number) => {
            const message = typeof log === 'string' ? log : log.message;
            const time = log.timestamp ? `<span class="text-slate-500 mr-3">${new Date(log.timestamp).toLocaleTimeString()}</span>` : '';
            const isGateway = message.includes('[Gateway]');
            const isError = message.toLowerCase().includes('fail') || message.toLowerCase().includes('error');
            
            html += `<div class="mb-1 py-1 leading-relaxed flex items-start gap-4 border-b border-white/[0.03] last:border-0 hover:bg-white/[0.02]">
                        <span class="text-slate-700 select-none w-4 font-black">${index + 1}</span>
                        <div class="flex-1">
                            ${time}
                            <span class="${isError ? 'text-rose-400' : isGateway ? 'text-emerald-400 font-bold' : 'text-slate-200'}">${message}</span>
                        </div>
                     </div>`;
        });
        html += `</div>`;

        (window as any).Swal.fire({
            title: `<div class="flex items-center gap-3 text-left">
                        <i class="ti ti-terminal text-emerald-500 text-lg"></i>
                        <span class="text-xs font-black text-slate-400 uppercase tracking-[0.4em] font-mono">Console::Trace::${reference}</span>
                    </div>`,
            html: html,
            width: '850px',
            background: '#1e293b',
            showConfirmButton: true,
            confirmButtonText: 'CLOSE_TERMINAL',
            confirmButtonColor: '#10b981',
            customClass: { 
                popup: 'rounded-[1.5rem] border border-white/20 shadow-2xl overflow-hidden',
                confirmButton: 'px-10 py-3 rounded-xl font-mono text-[10px] uppercase tracking-widest'
            }
        });
    } catch (e) {
        (window as any).Swal.fire('Error', 'Could not fetch logs', 'error');
    }
};

const syncingRefs = ref<Set<string>>(new Set());

const syncStatus = async (reference: string) => {
    syncingRefs.value.add(reference);
    try {
        await axios.post(`/api/payment/${reference}/sync`, {}, {
            headers: {
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });
        await fetchTransactions();
    } catch (e: any) {
        console.error('Sync failed', e);
    } finally {
        syncingRefs.value.delete(reference);
    }
};

const deleteTransaction = async (reference: string) => {
    const result = await (window as any).Swal.fire({
        title: '<span class="text-sm font-black">Delete Transaction?</span>',
        html: `<span class="text-xs text-slate-400">This will permanently remove <strong class="font-mono text-rose-400">#${reference}</strong> and all its logs. This cannot be undone.</span>`,
        icon: 'warning',
        background: '#1e293b',
        color: '#f8fafc',
        showCancelButton: true,
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        buttonsStyling: false,
        customClass: {
            confirmButton: 'px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-xs mr-2',
            cancelButton: 'px-6 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-black text-xs'
        }
    });
    if (!result.isConfirmed) return;
    try {
        await axios.delete(`/api/transactions/${reference}`, {
            headers: { 'Authorization': `Bearer ${props.apiKey}`, 'X-API-Secret': props.apiSecret }
        });
        await fetchTransactions();
    } catch (e: any) {
        (window as any).Swal.fire('Error', e.response?.data?.error || 'Failed to delete', 'error');
    }
};

const clearAllTransactions = async () => {
    if (transactions.value.length === 0) return;
    const result = await (window as any).Swal.fire({
        title: '<span class="text-sm font-black">Clear All Logs?</span>',
        html: `<span class="text-xs text-slate-400">This will permanently delete <strong class="text-rose-400">${transactions.value.length} transaction${transactions.value.length !== 1 ? 's' : ''}</strong> and all associated logs for the current environment. This cannot be undone.</span>`,
        icon: 'warning',
        background: '#1e293b',
        color: '#f8fafc',
        showCancelButton: true,
        confirmButtonText: 'Clear All',
        cancelButtonText: 'Cancel',
        buttonsStyling: false,
        customClass: {
            confirmButton: 'px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-xs mr-2',
            cancelButton: 'px-6 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-black text-xs'
        }
    });
    if (!result.isConfirmed) return;
    try {
        await axios.delete(`/api/transactions?environment=${env.currentEnv}`, {
            headers: { 'Authorization': `Bearer ${props.apiKey}`, 'X-API-Secret': props.apiSecret }
        });
        await fetchTransactions();
    } catch (e: any) {
        (window as any).Swal.fire('Error', e.response?.data?.error || 'Failed to clear', 'error');
    }
};
const viewPayload = (log: any) => {
    let payloadStr = '';
    try {
        const parsed = typeof log.payload === 'string' ? JSON.parse(log.payload) : log.payload;
        payloadStr = JSON.stringify(parsed, null, 4);
    } catch (e) {
        payloadStr = typeof log.payload === 'string' ? log.payload : 'Unable to parse payload';
    }

    (window as any).Swal.fire({
        title: '<span class="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Webhook Payload</span>',
        html: `<div class="bg-[#0f172a] rounded-2xl p-6 font-mono text-[12px] text-left max-h-[70vh] overflow-y-auto custom-scrollbar border border-white/10 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
                 <pre class="text-emerald-400 leading-relaxed">${payloadStr}</pre>
               </div>`,
        width: '600px',
        background: '#1e293b',
        confirmButtonText: 'SAWA',
        buttonsStyling: false,
        customClass: { confirmButton: 'px-8 py-3 bg-emerald-600 text-white rounded-xl font-black text-xs' }
    });
};

const paginatedTransactions = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage;
    return transactions.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => Math.ceil(transactions.value.length / itemsPerPage));
const goToPage = (page: number) => { if (page >= 1 && page <= totalPages.value) currentPage.value = page; };

watch(() => env.currentEnv, () => { fetchTransactions(); currentPage.value = 1; });
watch(() => props.apiKey, () => { fetchTransactions(); currentPage.value = 1; });

onMounted(() => { fetchTransactions(); });
onUnmounted(() => { if (pollInterval.value) clearInterval(pollInterval.value); });
</script>

<template>
  <div class="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-black/5 dark:border-white/5 overflow-hidden shadow-sm transition-all duration-500">
    <!-- Header with Tabs -->
    <div class="px-6 pt-6 border-b border-black/5 dark:border-white/5">
        <div class="flex justify-between items-center mb-6">
            <div class="flex items-center gap-2">
                <h3 class="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                    <i class="ti ti-activity text-emerald-500 text-lg"></i>
                    Activity Monitor
                </h3>
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            
            <div class="flex gap-2">
                <button 
                    v-if="activeTab === 'transactions' && transactions.length > 0"
                    @click="clearAllTransactions" 
                    class="flex items-center gap-1.5 px-3 py-1.5 text-rose-500 hover:bg-rose-500/10 border border-rose-500/20 rounded-lg transition-all text-[9px] font-black uppercase tracking-wider"
                    title="Clear all transaction logs for this environment"
                >
                    <i class="ti ti-trash text-sm"></i> Clear All
                </button>
                <button @click="fetchTransactions" class="p-2 text-slate-400 hover:text-emerald-500 transition-all">
                    <i class="ti ti-refresh text-lg"></i>
                </button>
            </div>
        </div>

        <div class="flex space-x-6">
            <button @click="activeTab = 'transactions'" 
                    :class="activeTab === 'transactions' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-slate-400'" 
                    class="pb-4 border-b-2 font-bold text-[11px] uppercase tracking-widest transition-all">
                Transactions ({{ transactions.length }})
            </button>
            <button @click="activeTab = 'webhooks'" 
                    :class="activeTab === 'webhooks' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-slate-400'" 
                    class="pb-4 border-b-2 font-bold text-[11px] uppercase tracking-widest transition-all">
                Webhooks ({{ webhookLogs.length }})
            </button>
        </div>
    </div>
    
    <div class="overflow-x-auto no-scrollbar min-h-[400px]">
      <!-- Transactions Table -->
      <table v-if="activeTab === 'transactions'" class="w-full text-left">
        <thead class="bg-slate-50 dark:bg-white/5 text-slate-400 text-[9px] uppercase font-black tracking-[0.15em]">
          <tr>
            <th class="px-6 py-4">Reference</th>
            <th class="px-6 py-4">Customer</th>
            <th class="px-6 py-4">Phone</th>
            <th class="px-6 py-4">Amount</th>
            <th class="px-6 py-4 text-center">Status</th>
            <th class="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-black/5 dark:divide-white/5">
          <tr v-for="tx in paginatedTransactions" :key="tx.reference" class="group hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
            <td class="px-6 py-4">
                <span class="font-mono text-xs font-bold text-slate-900 dark:text-white">#{{ tx.reference }}</span>
            </td>
            <td class="px-6 py-4">
                <div class="flex flex-col">
                    <!-- Show pulsing 'Resolving...' for PENDING or PROCESSING without a name -->
                    <template v-if="(!tx.customer_name || tx.customer_name === 'Awaiting network response...') && (tx.status === 'PENDING' || tx.status === 'PROCESSING')">
                        <span class="text-xs font-black text-blue-400 animate-pulse flex items-center gap-1">
                            <i class="ti ti-loader-2 animate-spin text-sm"></i> Resolving...
                        </span>
                    </template>
                    <!-- Show name if resolved -->
                    <template v-else>
                        <span class="text-xs font-black text-slate-900 dark:text-white">
                            {{ tx.customer_name || '—' }}
                        </span>
                    </template>
                    <span class="text-[9px] text-slate-400 font-bold uppercase">{{ tx.provider }}</span>
                </div>
            </td>
            <td class="px-6 py-4 text-xs text-slate-500 dark:text-slate-400 font-medium">{{ tx.phone }}</td>
            <td class="px-6 py-4">
                <span class="text-xs font-black text-slate-900 dark:text-white">{{ tx.amount.toLocaleString() }}</span>
                <span class="text-[9px] text-slate-400 ml-1 font-bold">TZS</span>
            </td>
            <td class="px-6 py-4 text-center">
                <div class="inline-flex items-center px-3 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest" 
                     :class="tx.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 
                             tx.status === 'FAILED' ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' : 
                             'bg-blue-500/10 text-blue-600 border-blue-500/20'">
                    {{ tx.status }}
                </div>
            </td>
            <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                    <!-- Force Sync button for PENDING or PROCESSING live transactions -->
                    <button 
                        v-if="tx.status === 'PENDING' || tx.status === 'PROCESSING'"
                        @click="syncStatus(tx.reference)"
                        :disabled="syncingRefs.has(tx.reference)"
                        class="inline-flex items-center justify-center w-9 h-9 bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white rounded-xl transition-all border border-blue-500/20 disabled:opacity-40"
                        title="Force sync status from ClickPesa"
                    >
                        <i :class="['ti', syncingRefs.has(tx.reference) ? 'ti-loader-2 animate-spin' : 'ti-refresh', 'text-base']"></i>
                    </button>
                    <!-- View Logs button -->
                    <button @click="viewLogs(tx.reference)" class="inline-flex items-center justify-center w-9 h-9 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-400 hover:text-white rounded-xl transition-all border border-emerald-500/20 shadow-sm" title="View Transaction Logs">
                        <i class="ti ti-file-code text-base"></i>
                    </button>
                    <!-- Delete button -->
                    <button @click="deleteTransaction(tx.reference)" class="inline-flex items-center justify-center w-9 h-9 opacity-0 group-hover:opacity-100 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl transition-all border border-rose-500/20" title="Delete this transaction">
                        <i class="ti ti-trash text-base"></i>
                    </button>
                </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty State inside Table -->
      <div v-if="activeTab === 'transactions' && transactions.length === 0" class="flex flex-col items-center justify-center py-20 opacity-30">
          <i class="ti ti-layers-subtract text-4xl mb-2"></i>
          <p class="text-[10px] font-black uppercase tracking-widest">No activity found</p>
      </div>

      <!-- Webhooks Table -->
      <table v-if="activeTab === 'webhooks'" class="w-full text-left">
        <thead class="bg-slate-50 dark:bg-white/5 text-slate-400 text-[9px] uppercase font-black tracking-[0.15em]">
          <tr>
            <th class="px-6 py-4">Endpoint</th>
            <th class="px-6 py-4 text-center">Status</th>
            <th class="px-6 py-4 text-center">Payload</th>
            <th class="px-6 py-4 text-right">Time</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-black/5 dark:divide-white/5">
          <tr v-for="log in webhookLogs" :key="log.id" class="group hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
            <td class="px-6 py-4 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 truncate max-w-[200px]">{{ log.url }}</td>
            <td class="px-6 py-4 text-center">
                <span class="px-2 py-1 rounded text-[9px] font-black uppercase border" :class="log.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'">{{ log.status }}</span>
            </td>
            <td class="px-6 py-4 text-center">
                <button @click="viewPayload(log)" class="p-2 bg-slate-100 dark:bg-white/10 hover:bg-emerald-500 hover:text-white rounded-lg transition-all text-slate-400">
                    <i class="ti ti-code text-sm"></i>
                </button>
            </td>
            <td class="px-6 py-4 text-right text-[10px] font-bold text-slate-400">{{ new Date(log.created_at).toLocaleTimeString() }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Compact Pagination -->
    <div v-if="totalPages > 1" class="px-6 py-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
      <div class="text-[9px] text-slate-400 uppercase font-black tracking-widest">
        Page {{ currentPage }} of {{ totalPages }}
      </div>
      <div class="flex gap-2">
        <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1" class="p-1.5 rounded-lg border border-black/5 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-20 transition-all">
            <i class="ti ti-chevron-left"></i>
        </button>
        <button @click="goToPage(currentPage + 1)" :disabled="currentPage === totalPages" class="p-1.5 rounded-lg border border-black/5 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-20 transition-all">
            <i class="ti ti-chevron-right"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.custom-scrollbar::-webkit-scrollbar { width: 5px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
</style>
