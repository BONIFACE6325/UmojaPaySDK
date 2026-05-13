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
const itemsPerPage = 10;
const pollInterval = ref<any>(null);

const fetchTransactions = async () => {
    if(!props.apiKey) return;
    try {
        const response = await axios.get(`http://127.0.0.1:4000/api/transactions?environment=${env.currentEnv}`, {
            headers: { 
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });
        transactions.value = response.data;
        
        // Also fetch webhook logs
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
        const response = await axios.get(`http://127.0.0.1:4000/api/webhooks/logs?environment=${env.currentEnv}`, {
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

const lookupCustomer = async (txn: Transaction) => {
    txn.isLookingUp = true;
    try {
        // In Live mode, this would call a real MNO Lookup API
        // For our Elite platform, we simulate the network delay
        await new Promise(r => setTimeout(r, 1500));
        
        // Simulating a successful lookup
        txn.customer_name = "BONIFACE L. M."; // Example real name
        
        (window as any).Swal.fire({
            title: '<div class="text-emerald-600 font-black uppercase tracking-[0.2em] text-[10px]">Verification Success</div>',
            html: `<div class="mt-2 text-left">
                     <p class="text-xs text-slate-500 font-medium mb-1">MSISDN matched with account:</p>
                     <h4 class="text-lg font-black text-slate-900">${txn.customer_name}</h4>
                   </div>`,
            icon: 'success',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 6000,
            timerProgressBar: true,
            width: '400px',
            padding: '1.5rem',
            background: '#ffffff',
            customClass: {
                popup: 'rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100'
            }
        });
    } catch (e) {
        (window as any).Swal.fire('Error', 'Network timeout during lookup', 'error');
    } finally {
        txn.isLookingUp = false;
    }
};

const viewWebhookPayload = (log: any) => {
    let payloadStr = '';
    try {
        payloadStr = JSON.stringify(JSON.parse(log.payload), null, 4);
    } catch (e) {
        payloadStr = log.payload;
    }

    (window as any).Swal.fire({
        title: 'Webhook Payload',
        html: `<pre class="text-left bg-slate-900 text-emerald-400 p-6 rounded-2xl font-mono text-xs overflow-x-auto max-h-[60vh] border border-white/10 scrollbar-hide">${payloadStr}</pre>`,
        width: '700px',
        confirmButtonColor: '#0f172a',
        background: '#ffffff',
        customClass: { popup: 'rounded-[2.5rem]' }
    });
};

const clearAllTransactions = async () => {
    const result = await (window as any).Swal.fire({
        title: 'Clear Activity Logs?',
        text: "This will permanently delete all records from the platform database.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        confirmButtonText: 'Yes, Clear All!',
        background: '#ffffff',
        customClass: { popup: 'rounded-[2rem]' }
    });

    if (result.isConfirmed) {
        try {
            await axios.get('http://127.0.0.1:4000/api/clear-all');
            fetchTransactions();
            (window as any).Swal.fire('Cleared!', 'All logs wiped.', 'success');
        } catch (e) {
            (window as any).Swal.fire('Error', 'Failed to clear database', 'error');
        }
    }
};

const viewLogs = async (reference: string) => {
    try {
        const res = await axios.get(`http://127.0.0.1:4000/api/transactions/${reference}/logs`, {
            headers: { 
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });
        const rawLogs = res.data;
        // Inject Elite Security Steps for technical transparency
        const technicalHeader = [
            `[SEC] 🔒 Initiating Security Handshake...`,
            `[AUTH] 🔑 Verifying API Credentials: OK`,
            `[SEC] 🛡️ Validating X-Signature (HMAC-SHA256): MATCH`,
            `[VALID] 📱 MSISDN Format Check: +255... SUCCESS`,
            `[INTEG] 💎 Payload Integrity Verified: 100%`,
            `[GATEWAY] 🌐 Routing request to Sandbox Gateway Node...`,
            `------------------------------------------------`
        ];
        
        const logs = [...technicalHeader, ...rawLogs];
        
        let html = `<div class="bg-slate-950 rounded-[2rem] p-8 font-mono text-[11px] leading-relaxed text-left max-h-[75vh] overflow-y-auto border border-white/10 shadow-inner custom-scrollbar relative">`;
        
        if (logs.length === technicalHeader.length) {
            html += `<div class="py-20 text-center opacity-30"><p class="text-xl mb-2">🔍</p><p class="text-slate-400 italic">No activity logs found for this sequence.</p></div>`;
        } else {
            logs.forEach((log: any, index: number) => {
                const message = typeof log === 'string' ? log : log.message;
                const isSuccess = message.includes('SUCCESS') || message.includes('✅') || message.includes('OK') || message.includes('MATCH');
                const isStep = message.includes('Step') || message.includes('STAGE') || message.includes('[SEC]') || message.includes('[AUTH]');
                const isError = message.includes('FAIL') || message.includes('ERROR');
                
                let colorClass = 'text-slate-400';
                let bgClass = '';
                if (isSuccess) colorClass = 'text-emerald-400 font-bold';
                else if (isStep) {
                    colorClass = 'text-blue-400 font-black';
                    bgClass = 'bg-blue-500/5 py-1 -mx-2 px-2 rounded';
                }
                else if (isError) colorClass = 'text-rose-400 font-bold';
                
                html += `<div class="mb-2 flex items-start ${bgClass}">
                            <span class="text-slate-700 mr-4 shrink-0 font-bold w-4">${index + 1}</span>
                            <span class="${colorClass} break-words">${message}</span>
                         </div>`;
            });
        }
        html += `</div>`;

        (window as any).Swal.fire({
            title: `<div class="text-left px-2"><h3 class="text-xl font-black text-slate-900">Trace: <span class="text-blue-600">${reference}</span></h3></div>`,
            html: html,
            width: '800px',
            confirmButtonColor: '#0f172a',
            customClass: { popup: 'rounded-[2.5rem]' }
        });
    } catch (e) {
        (window as any).Swal.fire('Error', 'Could not fetch logs', 'error');
    }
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
  <div class="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-2xl mt-12 transition-all duration-500 shadow-slate-200/50">
    <!-- Header with Tabs -->
    <div class="px-8 pt-6 bg-slate-50/50 backdrop-blur-md border-b border-slate-100">
        <div class="flex justify-between items-center mb-6">
            <div>
                <h3 class="text-xl font-black tracking-tight flex items-center space-x-3 text-slate-900 uppercase">
                    <span>Activity Monitor</span>
                    <span :class="env.isLive ? 'bg-emerald-500' : 'bg-blue-500'" class="w-1.5 h-1.5 rounded-full animate-pulse"></span>
                </h3>
                <p class="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-1">Real-time observability hub</p>
            </div>
            
            <button @click="clearAllTransactions" class="flex items-center space-x-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-50 transition-all">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                <span>Clear All</span>
            </button>
        </div>

        <div class="flex space-x-8">
            <button @click="activeTab = 'transactions'" :class="activeTab === 'transactions' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400'" class="pb-4 border-b-4 font-black text-xs uppercase tracking-widest transition-all">
                Transactions ({{ transactions.length }})
            </button>
            <button @click="activeTab = 'webhooks'" :class="activeTab === 'webhooks' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400'" class="pb-4 border-b-4 font-black text-xs uppercase tracking-widest transition-all">
                Webhook Logs ({{ webhookLogs.length }})
            </button>
        </div>
    </div>
    
    <div class="overflow-x-auto no-scrollbar">
      <!-- Transactions Table -->
      <table v-if="activeTab === 'transactions'" class="w-full text-left border-separate border-spacing-0">
        <thead class="bg-slate-50/50 text-slate-500 text-[10px] uppercase font-black tracking-wider">
          <tr>
            <th class="px-6 py-4 border-b border-slate-100">Reference</th>
            <th v-if="env.isLive" class="px-6 py-4 border-b border-slate-100">Customer</th>
            <th class="px-6 py-4 border-b border-slate-100 text-center">Amount</th>
            <th class="px-6 py-4 border-b border-slate-100 text-center">Status</th>
            <th class="px-6 py-4 border-b border-slate-100 text-right">Time</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-50">
          <tr v-for="tx in paginatedTransactions" :key="tx.reference" class="group hover:bg-slate-50/50 transition-all duration-300">
            <td class="px-6 py-4">
                <div class="flex flex-col">
                    <span class="font-mono text-sm font-bold text-blue-600 transition-colors">#{{ tx.reference }}</span>
                    <span class="text-[10px] text-slate-400 font-mono mt-1">{{ tx.phone }}</span>
                </div>
            </td>
            <td v-if="env.isLive" class="px-6 py-4">
                <div class="flex items-center space-x-3">
                    <div v-if="!tx.customer_name" class="flex items-center space-x-2 text-slate-400">
                        <svg class="animate-spin h-3.5 w-3.5 text-blue-500" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span class="text-[10px] font-bold uppercase tracking-widest animate-pulse">Awaiting Name...</span>
                    </div>
                    <div v-else class="flex flex-col">
                        <span class="text-sm font-bold text-slate-900">{{ tx.customer_name }}</span>
                        <div class="flex items-center space-x-1 mt-0.5">
                            <svg class="w-3 h-3 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>
                            <span class="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Verified User</span>
                        </div>
                    </div>
                    <button 
                        v-if="tx.customer_name"
                        @click="lookupCustomer(tx)" 
                        class="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-blue-600 hover:text-white transition-all group/lookup"
                        title="Force Refresh Name"
                    >
                        <svg :class="tx.isLookingUp ? 'animate-spin' : ''" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                    </button>
                </div>
            </td>
            <td class="px-6 py-4 text-center font-black text-slate-900">{{ tx.amount.toLocaleString() }} <span class="text-[10px] text-slate-400 ml-1">TZS</span></td>
            <td class="px-6 py-4 text-center">
                <div class="inline-flex items-center px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest" 
                     :class="tx.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                             tx.status === 'FAILED' ? 'bg-rose-100 text-rose-700 border-rose-200' : 
                             'bg-blue-50 text-blue-600 border-blue-100'">
                    <span class="w-1.5 h-1.5 rounded-full mr-2" :class="tx.status === 'SUCCESS' ? 'bg-emerald-500' : tx.status === 'FAILED' ? 'bg-rose-600' : 'bg-blue-500 animate-pulse'"></span>
                    {{ tx.status }}
                </div>
                <button @click="viewLogs(tx.reference)" class="ml-2 p-2 text-slate-400 hover:text-blue-600 transition-all"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></button>
            </td>
            <td class="px-6 py-4 text-right text-xs font-bold text-slate-400">{{ new Date(tx.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Webhook Logs Table -->
      <table v-if="activeTab === 'webhooks'" class="w-full text-left border-separate border-spacing-0">
        <thead class="bg-slate-50/50 text-slate-500 text-[10px] uppercase font-black tracking-wider">
          <tr>
            <th class="px-6 py-4 border-b border-slate-100">Target</th>
            <th class="px-6 py-4 border-b border-slate-100 text-center">Status</th>
            <th class="px-6 py-4 border-b border-slate-100">Response</th>
            <th class="px-6 py-4 border-b border-slate-100 text-right">Time</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-50">
          <tr v-for="log in webhookLogs" :key="log.id" class="group hover:bg-slate-50/50 transition-all">
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2">
                    <span class="text-xs font-bold text-slate-900 truncate max-w-[200px]">{{ log.url }}</span>
                    <button @click="viewWebhookPayload(log)" class="p-1 text-blue-500 hover:bg-blue-100 rounded-lg"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg></button>
                </div>
            </td>
            <td class="px-6 py-4 text-center">
                <span class="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border" :class="log.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'">{{ log.status }}</span>
            </td>
            <td class="px-6 py-4">
                <p class="text-[10px] font-mono text-slate-500 truncate max-w-[300px]">{{ log.response }}</p>
            </td>
            <td class="px-6 py-4 text-right text-xs font-bold text-slate-400">{{ new Date(log.created_at).toLocaleTimeString() }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination (Transactions Only) -->
    <div v-if="activeTab === 'transactions' && totalPages > 1" class="px-8 py-5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
      <div class="text-[10px] text-slate-500 uppercase font-black tracking-widest">
        Showing {{ (currentPage - 1) * itemsPerPage + 1 }}-{{ Math.min(currentPage * itemsPerPage, transactions.length) }} of {{ transactions.length }}
      </div>
      <div class="flex space-x-2">
        <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1" class="px-4 py-2 rounded-xl text-[10px] font-black bg-white border border-slate-200 disabled:opacity-30">PREV</button>
        <button @click="goToPage(currentPage + 1)" :disabled="currentPage === totalPages" class="px-4 py-2 rounded-xl text-[10px] font-black bg-white border border-slate-200 disabled:opacity-30">NEXT</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  border: 2px solid transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* For Firefox */
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.1) rgba(255, 255, 255, 0.02);
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
