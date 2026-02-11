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
let interval: any;

const fetchTransactions = async () => {
    if(!props.apiKey) return;
    try {
        const response = await axios.get(`http://localhost:4000/api/transactions?environment=${env.currentEnv}`, {
            headers: { 
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });
        transactions.value = response.data;
    } catch (e) {
        console.error("Failed to fetch transactions");
    }
};

const syncStatus = async (reference: string) => {
    if(!props.apiKey) return;
    try {
        await axios.post(`http://localhost:4000/api/payment/${reference}/sync`, {}, {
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
    interval = setInterval(fetchTransactions, 2000); // Poll every 2s
});

onUnmounted(() => {
    clearInterval(interval);
});
</script>

<template>
  <div class="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-2xl mt-12 transition-all duration-500 shadow-slate-200/50">
    <div class="px-8 py-6 border-b border-slate-100 bg-slate-50/50 backdrop-blur-md flex justify-between items-center">
      <div>
          <h3 class="text-xl font-black tracking-tight flex items-center space-x-2 text-slate-900">
            <span>Recent Activity</span>
            <span v-if="env.isLive" class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span v-else class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
          </h3>
          <p class="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-1">
            Filtered by: {{ env.currentEnv }} mode
          </p>
      </div>
      <button @click="fetchTransactions" 
              class="p-3 text-slate-400 hover:text-slate-900 transition-all rounded-xl hover:bg-slate-100 border border-transparent hover:border-slate-200">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
      </button>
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
                <span v-if="tx.customer_name" class="text-sm font-bold text-slate-900">{{ tx.customer_name }}</span>
                <span v-else class="text-sm text-slate-400 italic">Unknown</span>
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
