<script setup lang="ts">
import { ref, watch } from 'vue';
import axios from 'axios';
import { useEnvStore } from '../stores/env';
import { signRequest } from '../utils/security'; // specific util for frontend simulator

const env = useEnvStore();

const props = defineProps<{
  apiKey: string;
  apiSecret: string;
  phone: string;
  amount: number;
  currency: string;
  cpClientId: string;
  cpApiKey: string;
}>();

const emit = defineEmits(['update:phone', 'update:amount', 'update:currency', 'update:cpClientId', 'update:cpApiKey']);

const reference = ref('');
const loading = ref(false);
const status = ref('');
const resultMessage = ref('');
const logs = ref<string[]>([]);
const pollingLogs = ref(false);
const autoClearTimer = ref<any>(null);

// Auto-normalize phone number (0 -> 255)
watch(() => props.phone, (newVal) => {
    if (newVal.startsWith('0')) {
        const normalized = '255' + newVal.substring(1);
        emit('update:phone', normalized);
    }
});

// Persist only when necessary, but keep reactive flow
watch(() => props.cpClientId, (val) => localStorage.setItem('cp_client_id', val));
watch(() => props.cpApiKey, (val) => localStorage.setItem('cp_api_key', val));

const fetchLogs = async () => {
  try {
    const res = await axios.get('http://127.0.0.1:4000/api/logs');
    logs.value = res.data;
  } catch (e) {
    console.error('Failed to fetch logs');
  }
};

const pay = async () => {
  if (autoClearTimer.value) clearTimeout(autoClearTimer.value);
  
  loading.value = true;
  resultMessage.value = '';
  logs.value = []; // clear old logs
  pollingLogs.value = true;
  
  // Start polling
  const interval = setInterval(async () => {
      if (!pollingLogs.value) {
          clearInterval(interval);
          return;
      }
      await fetchLogs();
  }, 1000);

  status.value = 'INITIATING';
  const payload: any = {
      phone: props.phone,
      amount: props.amount,
      currency: props.currency,
      reference: reference.value || `REF-${Date.now()}`,
      origin: 'Developer Portal Simulator'
  };

  if (env.isLive) {
      payload.live_credentials = {
          gateway: 'clickpesa',
          apiKey: props.cpClientId,
          apiSecret: props.cpApiKey,
          environment: 'production'
      };
  }

  const signature = signRequest(payload, props.apiSecret);

  try {
    await axios.post('http://127.0.0.1:4000/api/payment', payload, {
      headers: {
        'Authorization': `Bearer ${props.apiKey}`,
        'X-API-Secret': props.apiSecret,
        'X-Signature': signature
      }
    });
    
    status.value = 'PROCESSING';
    resultMessage.value = 'USSD Push initiated. Please check your phone for the PIN prompt...';
    
    // Show Professional Alert
    (window as any).Swal.fire({
        title: 'Payment Initiated!',
        text: 'Please enter your PIN on your mobile phone to complete the transaction.',
        icon: 'info',
        confirmButtonColor: '#059669',
        background: '#ffffff',
        customClass: {
            popup: 'rounded-[2rem]'
        }
    });

  } catch (error: any) {
    status.value = 'FAILED';
    resultMessage.value = error.response?.data?.error || error.message;
    
    (window as any).Swal.fire({
        title: 'Payment Failed',
        text: resultMessage.value,
        icon: 'error',
        confirmButtonColor: '#dc2626'
    });
  } finally {
    loading.value = false;
    // Keep polling logs for a bit
    setTimeout(() => {
        pollingLogs.value = false;
    }, 10000);
  }
};
</script>

<template>
  <div class="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-2xl shadow-slate-200/50 relative overflow-hidden group h-full">
    <div class="absolute top-0 right-0 w-32 h-32 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-5 -mr-16 -mt-16 animate-blob"></div>
    <div class="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-5 -ml-16 -mb-16 animate-blob animation-delay-2000"></div>

    <div class="flex items-center justify-between mb-8 relative z-10">
        <h3 class="text-2xl font-black tracking-tight flex items-center text-slate-900">
            <svg class="w-6 h-6 mr-3" :class="env.isLive ? 'text-emerald-500' : 'text-blue-500'" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            {{ env.isLive ? 'Live Terminal' : 'Simulator' }}
        </h3>
        <div v-if="env.isSandbox" class="text-[10px] font-black px-3 py-1 bg-blue-500/10 text-blue-600 border border-blue-500/20 rounded-full uppercase tracking-widest">
            Fake Settlements
        </div>
        <div v-else class="text-[10px] font-black px-3 py-1 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 rounded-full uppercase tracking-widest flex items-center">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-2"></span>
            Real Money
        </div>
    </div>

    <form @submit.prevent="pay" class="space-y-6 relative z-10">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="space-y-2">
            <label class="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Customer Phone</label>
            <input 
              :value="phone" 
              @input="emit('update:phone', ($event.target as HTMLInputElement).value)" 
              type="text" 
              placeholder="255754000000"
              class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 text-sm text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all font-mono shadow-sm"
            >
        </div>

        <div class="space-y-2">
            <label class="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Amount (TZS)</label>
            <input 
              :value="amount" 
              @input="emit('update:amount', parseInt(($event.target as HTMLInputElement).value))" 
              type="number" 
              class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 text-sm text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all font-mono shadow-sm"
            >
        </div>
      </div>



      <!-- Production Credentials (Live Only) -->
      <div v-if="env.isLive" class="space-y-6 p-6 bg-emerald-500/5 rounded-3xl border border-emerald-500/20 animate-fade-in">
          <div class="flex items-center space-x-2 mb-2">
              <svg class="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>
              <h4 class="text-xs font-black uppercase tracking-widest text-emerald-600">ClickPesa Credentials</h4>
          </div>
          
          <div class="space-y-4">
              <div class="space-y-2">
                <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Client ID</label>
                <input 
                  :value="cpClientId" 
                  @input="emit('update:cpClientId', ($event.target as HTMLInputElement).value)" 
                  type="text" 
                  placeholder="IDhVQ..."
                  class="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 outline-none transition-all font-mono"
                >
              </div>
              <div class="space-y-2">
                <label class="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">API Key Secret</label>
                <input 
                  :value="cpApiKey" 
                  @input="emit('update:cpApiKey', ($event.target as HTMLInputElement).value)" 
                  type="password" 
                  placeholder="SKWpd..."
                  class="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-900 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 outline-none transition-all font-mono"
                >
              </div>
          </div>
          
          <div class="p-4 bg-white border border-emerald-500/20 rounded-xl shadow-sm">
              <p class="text-[10px] text-emerald-600/70 leading-relaxed font-bold italic">
                  Payments made here will be executed on the <strong>Live ClickPesa Production</strong> network. Use with caution.
              </p>
          </div>
      </div>

      <button 
        type="submit" 
        :disabled="loading || status === 'PROCESSING'"
        class="w-full relative overflow-hidden group/btn font-black text-sm py-4 rounded-2xl shadow-2xl transform active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center h-14"
        :class="env.isLive ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/30' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30'"
      >
        <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:animate-shimmer"></div>
        <svg v-if="loading || status === 'PROCESSING'" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        <span class="uppercase tracking-widest">
            {{ status === 'PROCESSING' ? (env.isLive ? 'Awaiting Provider...' : 'Simulating Payment...') : (loading ? 'Connecting...' : (env.isLive ? 'Initiate Real Payment' : 'Trigger Mock Payment')) }}
        </span>
      </button>

      <div v-if="resultMessage" class="p-5 rounded-2xl text-xs font-bold animate-fade-in border flex flex-col justify-center transition-all duration-500 shadow-sm" 
           :class="{
               'bg-red-50 text-red-600 border-red-200': status === 'FAILED', 
               'bg-emerald-50 text-emerald-600 border-emerald-200': status === 'SUCCESS',
               'bg-blue-50 text-blue-600 border-blue-200': status === 'PROCESSING' || status === 'INITIATING'
           }">
        <div class="flex items-center space-x-3">
            <div v-if="status === 'PROCESSING' || status === 'INITIATING'" class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
            <div v-else-if="status === 'SUCCESS'" class="w-2 h-2 rounded-full bg-emerald-500"></div>
            <div v-else-if="status === 'FAILED'" class="w-2 h-2 rounded-full bg-red-500"></div>
            <span class="uppercase tracking-widest font-black text-[10px]">{{ status }}</span>
        </div>
        <p class="mt-2 font-bold normal-case text-sm leading-relaxed">{{ resultMessage }}</p>
      </div>

      <!-- NEW: Professional Terminal Activity Logs -->
      <div v-if="logs.length > 0" class="mt-10 space-y-4 animate-fade-in">
          <div class="flex items-center justify-between ml-1">
              <h4 class="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
                  <span class="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
                  System Activity Logs
              </h4>
              <span class="text-[9px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">Live Stream</span>
          </div>

          <div class="bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
              <!-- Terminal Header -->
              <div class="bg-slate-800/50 px-4 py-2 flex items-center space-x-1.5 border-b border-white/5">
                  <div class="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                  <div class="w-2.5 h-2.5 rounded-full bg-amber-500/50"></div>
                  <div class="w-2.5 h-2.5 rounded-full bg-emerald-500/50"></div>
                  <span class="text-[9px] font-mono text-slate-500 ml-4">umoja-pay-gateway --v1.0</span>
              </div>

              <!-- Log Content -->
              <div class="p-5 font-mono text-[11px] leading-relaxed space-y-2 max-h-64 overflow-y-auto scrollbar-hide">
                  <div v-for="(log, i) in logs" :key="i" class="flex items-start group">
                      <span class="text-slate-600 mr-3 select-none shrink-0">{{ log.match(/\[(.*?)\]/)?.[1] || '00:00' }}</span>
                      <div class="break-all">
                          <span v-if="log.includes('SUCCESS')" class="text-emerald-400 font-bold">● {{ log.replace(/\[.*?\]/, '') }}</span>
                          <span v-else-if="log.includes('Step')" class="text-blue-400 font-bold">{{ log.replace(/\[.*?\]/, '') }}</span>
                          <span v-else-if="log.includes('FAIL')" class="text-red-400 font-bold">✖ {{ log.replace(/\[.*?\]/, '') }}</span>
                          <span v-else class="text-slate-300 opacity-90">{{ log.replace(/\[.*?\]/, '') }}</span>
                      </div>
                  </div>
                  <div class="animate-pulse flex space-x-1 items-center text-slate-600 pt-2">
                      <span class="w-1 h-3 bg-slate-600"></span>
                      <span class="text-[9px]">Listening for events...</span>
                  </div>
              </div>
          </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
@keyframes shimmer {
  100% { transform: translateX(100%); }
}
.animate-shimmer {
  animation: shimmer 2s infinite;
}
</style>
