<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';
import { useEnvStore } from '../stores/env';
import UssdSimulator from './UssdSimulator.vue';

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

const emit = defineEmits(['update:phone', 'update:amount', 'update:currency', 'update:cpClientId', 'update:cpApiKey', 'onSuccess']);

const loading = ref(false);
const message = ref<{ text: string; type: 'success' | 'error' } | null>(null);
const showSimulator = ref(false);

const handlePayClick = () => {
    if (loading.value) return;
    
    if (!props.phone || !props.amount) {
        message.value = { text: 'Please enter phone and amount', type: 'error' };
        return;
    }

    if (env.isLive) {
        processActualPayment();
    } else {
        showSimulator.value = true;
    }
};

const processActualPayment = async (forceStatus?: string) => {
    loading.value = true;
    message.value = null;
    showSimulator.value = false;

    try {
        const payload: any = {
            amount: props.amount,
            phone: props.phone,
            currency: props.currency,
            reference: 'REF-' + Date.now(),
            force_status: forceStatus // Pass FAILED if PIN was wrong/cancelled
        };

        if (env.isLive) {
            payload.live_credentials = {
                gateway: 'clickpesa',
                apiKey: props.cpClientId,
                apiSecret: props.cpApiKey,
                environment: 'production'
            };
        }

        const result = await axios.post('http://127.0.0.1:4000/api/payment', payload, {
            headers: {
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });

        if (forceStatus === 'FAILED') {
            message.value = { type: 'error', text: `Transaction Failed: Invalid PIN entry simulated.` };
        } else {
            message.value = { text: `Transaction initiated: ${result.data.reference}`, type: 'success' };
        }
        emit('onSuccess');
    } catch (e: any) {
        message.value = { 
            text: e.response?.data?.error || 'Failed to initiate payment.', 
            type: 'error' 
        };
    } finally {
        loading.value = false;
    }
};

const handleSimCancel = () => {
    showSimulator.value = false;
    message.value = { text: 'Transaction cancelled by user.', type: 'error' };
};
</script>

<template>
    <div class="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-2xl relative overflow-hidden transition-all duration-500 h-full flex flex-col">
        <!-- Decoration -->
        <div class="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
        
        <div class="flex-1 space-y-6 relative z-10">
            <div class="flex items-center justify-between mb-2">
                <h3 class="text-xl font-black tracking-tight flex items-center text-slate-900 uppercase">
                    <span :class="env.isLive ? 'text-emerald-500' : 'text-blue-500'" class="mr-2">⚡</span>
                    {{ env.isLive ? 'Live Terminal' : 'Sandbox Terminal' }}
                </h3>
            </div>

            <!-- Sandbox Credentials (Visible only in Sandbox to fill space) -->
            <div v-if="!env.isLive" class="space-y-6 p-6 bg-blue-50/50 rounded-[2rem] border border-blue-100 animate-fade-in">
                <div class="flex items-center space-x-2 mb-2">
                    <div class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                    <span class="text-[10px] font-black text-blue-700 uppercase tracking-widest">Sandbox Environment Active</span>
                </div>
                <div class="space-y-4">
                    <div class="space-y-2">
                        <label class="text-[9px] font-black text-blue-600/60 uppercase tracking-widest ml-1">App ID (API Key)</label>
                        <div class="w-full bg-white border border-blue-100 rounded-xl p-3 text-[10px] font-mono text-blue-900 truncate">
                            {{ apiKey || 'NO_KEY_LOADED' }}
                        </div>
                    </div>
                    <div class="space-y-2">
                        <label class="text-[9px] font-black text-blue-600/60 uppercase tracking-widest ml-1">App Secret</label>
                        <div class="w-full bg-white border border-blue-100 rounded-xl p-3 text-[10px] font-mono text-blue-900 truncate">
                            {{ apiSecret ? '••••••••••••••••••••' : 'NO_SECRET' }}
                        </div>
                    </div>
                </div>
                <p class="text-[9px] text-blue-400 font-bold italic leading-tight">
                    * Simulation mode: No real money will be deducted.
                </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-2">
                    <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                    <input 
                        :value="phone"
                        @input="emit('update:phone', ($event.target as HTMLInputElement).value)"
                        type="text" 
                        class="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                        placeholder="255754000000"
                    />
                </div>
                <div class="space-y-2">
                    <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Amount (TZS)</label>
                    <input 
                        :value="amount"
                        @input="emit('update:amount', Number(($event.target as HTMLInputElement).value))"
                        type="number" 
                        class="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                        placeholder="1000"
                    />
                </div>
            </div>

            <!-- Live Credentials (Only if Live) -->
            <div v-if="env.isLive" class="space-y-6 p-6 bg-emerald-50/50 rounded-[2rem] border border-emerald-100 animate-fade-in">
                <div class="flex items-center space-x-2 mb-2">
                    <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span class="text-[10px] font-black text-emerald-700 uppercase tracking-widest">ClickPesa Live Gateway</span>
                </div>
                <div class="space-y-4">
                    <div class="space-y-2">
                        <label class="text-[9px] font-black text-emerald-600/60 uppercase tracking-widest ml-1">Client ID</label>
                        <input 
                            :value="cpClientId"
                            @input="emit('update:cpClientId', ($event.target as HTMLInputElement).value)"
                            type="text" 
                            class="w-full bg-white border border-emerald-100 rounded-xl p-3 text-xs font-mono outline-none focus:ring-4 focus:ring-emerald-500/10"
                        />
                    </div>
                    <div class="space-y-2">
                        <label class="text-[9px] font-black text-emerald-600/60 uppercase tracking-widest ml-1">API Key</label>
                        <input 
                            :value="cpApiKey"
                            @input="emit('update:cpApiKey', ($event.target as HTMLInputElement).value)"
                            type="password" 
                            class="w-full bg-white border border-emerald-100 rounded-xl p-3 text-xs font-mono outline-none focus:ring-4 focus:ring-emerald-500/10"
                        />
                    </div>
                </div>
            </div>

            <div v-if="message" 
                 :class="`p-4 rounded-2xl text-xs font-bold animate-scale-in flex items-center space-x-3 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`">
                <svg v-if="message.type === 'success'" class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                <svg v-else class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <span>{{ message.text }}</span>
            </div>
        </div>

        <button 
            @click="handlePayClick"
            :disabled="loading"
            :class="`w-full mt-8 py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] transition-all flex items-center justify-center space-x-3 shadow-xl relative z-10 ${env.isLive ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20 text-white' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20 text-white'}`"
        >
            <svg v-if="loading" class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            <span>{{ loading ? 'Processing...' : (env.isLive ? 'Authorize Real Payment' : 'Initiate Sandbox Simulation') }}</span>
        </button>

        <!-- The Realistic USSD Simulator Modal -->
        <UssdSimulator 
            :is-open="showSimulator"
            :amount="amount"
            app-name="TzPay Portal"
            :reference="'SIM-' + Date.now()"
            @success="processActualPayment"
            @fail="showSimulator = false"
            @cancel="handleSimCancel"
        />
    </div>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.4s ease-out; }
.animate-scale-in { animation: scaleIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
</style>
