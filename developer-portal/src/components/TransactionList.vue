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
  created_at: string;
}

const transactions = ref<Transaction[]>([]);
const currentPage = ref(1);
const itemsPerPage = 10;
const pollTimer = ref<any>(null);
const pollInterval = ref<any>(null);

const clearAllTransactions = async () => {
    const result = await (window as any).Swal.fire({
        title: 'Clear Transaction Logs?',
        text: "This will permanently delete all records from the platform database.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Yes, Clear All!',
        background: '#ffffff',
        customClass: {
            popup: 'rounded-[2rem]'
        }
    });

    if (result.isConfirmed) {
        try {
            await axios.get('http://127.0.0.1:4000/api/clear-all');
            await fetchTransactions();
            (window as any).Swal.fire({
                title: 'Cleared!',
                text: 'All logs have been wiped successfully.',
                icon: 'success',
                confirmButtonColor: '#059669'
            });
        } catch (e) {
            (window as any).Swal.fire('Error', 'Failed to clear database', 'error');
        }
    }
};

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

        // Intelligent Polling: 
        // If we have placeholders, poll faster (2s). 
        // Otherwise, just a regular background refresh (10s).
        const hasPlaceholders = transactions.value.some(t => 
            !t.customer_name || 
            t.customer_name === 'Customer' || 
            t.customer_name === 'Awaiting network response...' ||
            t.customer_name === 'TzPay User'
        );

        if (pollInterval.value) clearInterval(pollInterval.value);
        
        const nextInterval = hasPlaceholders ? 2000 : 10000;
        pollInterval.value = setInterval(fetchTransactions, nextInterval);
        
    } catch (e: any) {
        console.error("Failed to fetch transactions", e);
        console.error("Transaction Fetch Error Details:", e.response?.data);
    }
};

// Watch for environment changes to refresh data
watch(() => env.currentEnv, () => {
    if (pollTimer.value) clearTimeout(pollTimer.value);
    currentPage.value = 1;
    fetchTransactions();
});

onMounted(() => {
    fetchTransactions();
});

onUnmounted(() => {
    if (pollTimer.value) clearTimeout(pollTimer.value);
});

const viewLogs = async (reference: string) => {
    try {
        const res = await axios.get(`http://127.0.0.1:4000/api/transactions/${reference}/logs`, {
            headers: { 
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });
        const logs = res.data;
        
        let html = `
            <div class="bg-slate-950 rounded-3xl p-8 font-mono text-[11px] leading-relaxed text-left max-h-[80vh] overflow-y-auto border border-white/10 shadow-2xl scrollbar-hide">
                <div class="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                    <div class="flex items-center space-x-2">
                        <div class="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/20"></div>
                        <div class="w-3 h-3 rounded-full bg-amber-500 shadow-lg shadow-amber-500/20"></div>
                        <div class="w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/20"></div>
                    </div>
                    <span class="text-[9px] uppercase tracking-[0.2em] text-slate-500 font-black">Transaction Full Trace</span>
                </div>
        `;
        
        if (logs.length === 0) {
            html += `<p class="text-slate-600 italic">No background logs found for this reference. This might be a simulation with limited tracking.</p>`;
        } else {
            logs.forEach((log: string) => {
                const isSuccess = log.includes('SUCCESS') || log.includes('✅');
                const isStep = log.includes('Step');
                const isError = log.includes('FAIL') || log.includes('Error');
                
                let colorClass = 'text-slate-400';
                if (isSuccess) colorClass = 'text-emerald-400 font-bold';
                else if (isStep) colorClass = 'text-blue-400 font-bold';
                else if (isError) colorClass = 'text-red-400 font-bold';
                
                html += `<div class="mb-1.5 flex items-start">
                            <span class="text-slate-700 mr-3 shrink-0 select-none">#</span>
                            <span class="${colorClass}">${log}</span>
                         </div>`;
            });
        }
        
        html += `</div>`;

        (window as any).Swal.fire({
            title: `<div class="text-left px-2"><h3 class="text-xl font-black text-slate-900">Logs: <span class="text-blue-600 font-mono">${reference}</span></h3></div>`,
            html: html,
            width: '800px',
            confirmButtonColor: '#0f172a',
            confirmButtonText: 'Dismiss Terminal',
            background: '#ffffff',
            customClass: {
                popup: 'rounded-[2.5rem]'
            }
        });
    } catch (e) {
        (window as any).Swal.fire('Error', 'Could not fetch transaction logs', 'error');
    }
};

const syncStatus = async (reference: string) => {
    if(!props.apiKey) return;
    try {
        await axios.post(`http://127.0.0.1:4000/api/payment/${reference}/sync`, {}, {
            headers: { 
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });
        
        // Refresh list to show new status
        await fetchTransactions();
    } catch (e) {
        console.error("Failed to sync transaction status", e);
    }
};

const paginatedTransactions = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return transactions.value.slice(start, end);
});

const totalPages = computed(() => {
    return Math.ceil(transactions.value.length / itemsPerPage);
});

const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
    }
};

watch(() => env.currentEnv, () => {
    fetchTransactions();
    currentPage.value = 1;
});

watch(() => props.apiKey, () => {
    fetchTransactions();
    currentPage.value = 1;
});

onMounted(() => {
    fetchTransactions();
});

onUnmounted(() => {
    if (pollInterval.value) clearInterval(pollInterval.value);
    if (pollTimer.value) clearTimeout(pollTimer.value);
});
</script>

<template>
  <div class="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-2xl mt-12 transition-all duration-500 shadow-slate-200/50">
    <div class="px-8 py-6 border-b border-slate-100 bg-slate-50/50 backdrop-blur-md flex justify-between items-center">
      <div class="flex items-center space-x-4">
          <div>
              <h3 class="text-xl font-black tracking-tight flex items-center space-x-2 text-slate-900">
                <span>Transactions Feed</span>
                <span v-if="env.isLive" class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span v-else class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              </h3>
              <p class="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-1">
                {{ transactions.length }} total transactions found
              </p>
          </div>
      </div>
      
      <div class="flex items-center space-x-3">
          <button @click="clearAllTransactions" 
                  v-if="transactions.length > 0"
                  class="flex items-center space-x-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              <span>Clear Logs</span>
          </button>
          
          <button @click="fetchTransactions" 
                  class="p-3 text-slate-400 hover:text-slate-900 transition-all rounded-xl hover:bg-slate-100 border border-transparent hover:border-slate-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          </button>
      </div>
    </div>
    
    <div class="overflow-x-auto no-scrollbar">
      <table class="w-full text-left border-separate border-spacing-0">
        <thead class="bg-slate-50/50 text-slate-500 text-xs uppercase font-bold tracking-wider">
          <tr>
            <th class="px-6 py-4 border-b border-slate-100 font-black">Reference</th>
            <th class="px-6 py-4 border-b border-slate-100 font-black">Customer</th>
            <th class="px-6 py-4 border-b border-slate-100 font-black">Channel</th>
            <th class="px-6 py-4 border-b border-slate-100 text-center font-black">Amount</th>
            <th class="px-6 py-4 border-b border-slate-100 text-center font-black">Status</th>
            <th class="px-6 py-4 border-b border-slate-100 text-right font-black">Date</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-50">
          <tr v-for="tx in paginatedTransactions" :key="tx.reference" class="group hover:bg-slate-50 transition-all duration-300">
            <td class="px-6 py-4">
                <div class="flex flex-col">
                    <span class="font-mono text-sm font-bold text-blue-600 transition-colors">#{{ tx.reference }}</span>
                    <span class="text-xs text-slate-400 font-mono mt-1">{{ tx.phone }}</span>
                </div>
            </td>
            <td class="px-6 py-4">
                <div v-if="tx.customer_name && !['Customer', 'Awaiting network response...', 'TzPay User', 'Unknown'].includes(tx.customer_name)" class="text-sm font-bold text-slate-900">
                    {{ tx.customer_name }}
                </div>
                <div v-else class="flex items-center space-x-2">
                    <div class="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                    <span class="text-xs text-indigo-400 italic font-medium">Fetching Name...</span>
                </div>
            </td>
            <td class="px-6 py-4">
              <span class="px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide border transition-all duration-300"
                :class="{
                  'bg-red-500/10 text-red-500 border-red-500/20': tx.provider.includes('mpesa') || tx.provider.includes('airtel'),
                  'bg-blue-500/10 text-blue-500 border-blue-500/20': tx.provider.includes('tigo'),
                  'bg-amber-500/10 text-amber-500 border-amber-500/20': tx.provider.includes('halotel') || tx.provider === 'clickpesa',
                }">
                {{ tx.provider }}
              </span>
            </td>
            <td class="px-6 py-4 text-center">
                <span class="font-black text-base text-slate-900">{{ tx.amount.toLocaleString() }}</span>
                <span class="text-xs text-slate-400 font-black ml-1">TZS</span>
            </td>
            <td class="px-6 py-4">
              <div class="flex items-center justify-center">
                  <div class="px-4 py-2 rounded-xl border flex items-center space-x-2.5 transition-all duration-500"
                       :class="{
                         'bg-emerald-50 border-emerald-100 text-emerald-600': tx.status === 'SUCCESS',
                         'bg-red-50 border-red-100 text-red-600': tx.status === 'FAILED',
                         'bg-blue-50 border-blue-100 text-blue-600': tx.status === 'PENDING' || tx.status === 'PROCESSING'
                       }">
                    <span class="w-2 h-2 rounded-full" 
                          :class="{
                            'bg-emerald-500 shadow-[0_0_8px_emerald]': tx.status === 'SUCCESS',
                            'bg-red-500': tx.status === 'FAILED',
                            'bg-blue-500 animate-pulse': tx.status === 'PENDING' || tx.status === 'PROCESSING'
                          }"></span>
                    <span class="text-[10px] font-black uppercase tracking-widest">{{ tx.status }}</span>
                  </div>

                    <button v-if="tx.status === 'PENDING' || tx.status === 'PROCESSING'" 
                             @click.stop="syncStatus(tx.reference)"
                             class="ml-2 p-2 text-blue-400 hover:text-white hover:bg-blue-500/20 rounded-lg transition-all"
                             title="Check Live Status">
                         <svg class="w-4 h-4 hover:animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                     </button>
 
                     <button @click.stop="viewLogs(tx.reference)"
                             class="ml-2 p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                             title="View Detailed Logs">
                         <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                     </button>
                 </div>
               </td>
            <td class="px-6 py-4 text-right">
                <div class="flex flex-col items-end">
                    <span class="text-sm font-bold text-slate-600">{{ new Date(tx.created_at).toLocaleDateString() }}</span>
                    <span class="text-xs text-slate-400 font-bold mt-0.5">{{ new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}</span>
                </div>
            </td>
          </tr>
          <tr v-if="paginatedTransactions.length === 0 && transactions.length === 0">
            <td colspan="6" class="px-8 py-32 text-center">
                <div class="flex flex-col items-center opacity-60">
                    <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-2xl">🗳️</div>
                    <p class="text-sm font-black uppercase tracking-widest text-slate-500">No Activity in {{ env.currentEnv }}</p>
                    <p class="text-xs font-bold text-slate-400 mt-2 italic underline">Waiting for your first transaction...</p>
                </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="px-8 py-5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
      <div class="text-sm text-slate-500">
        Showing <span class="font-bold text-slate-900">{{ (currentPage - 1) * itemsPerPage + 1 }}</span> to 
        <span class="font-bold text-slate-900">{{ Math.min(currentPage * itemsPerPage, transactions.length) }}</span> of 
        <span class="font-bold text-slate-900 text-base">{{ transactions.length }}</span> transactions
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="goToPage(currentPage - 1)"
          :disabled="currentPage === 1"
          class="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all border shadow-sm"
          :class="currentPage === 1 ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed' : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50 active:scale-95'">
          PREV
        </button>
        
        <div class="flex items-center space-x-1">
          <button 
            v-for="page in totalPages" 
            :key="page"
            @click="goToPage(page)"
            class="w-10 h-10 rounded-xl text-xs font-black transition-all border shadow-sm"
            :class="page === currentPage ? 'bg-emerald-600 text-white border-emerald-500/20 shadow-lg shadow-emerald-500/20' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'">
            {{ page }}
          </button>
        </div>
        
        <button 
          @click="goToPage(currentPage + 1)"
          :disabled="currentPage === totalPages"
          class="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all border shadow-sm"
          :class="currentPage === totalPages ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed' : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50 active:scale-95'">
          NEXT
        </button>
      </div>
    </div>
  </div>
</template>
