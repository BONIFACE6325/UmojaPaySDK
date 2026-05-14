<script setup lang="ts">
import { ref, computed } from 'vue';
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

const emit = defineEmits(['update:phone', 'update:amount', 'update:currency', 'update:cpClientId', 'update:cpApiKey', 'update:apiKey', 'update:apiSecret', 'onSuccess']);

const loading = ref(false);
const message = ref<{ text: string; type: 'success' | 'error' } | null>(null);
const showSimulator = ref(false);

const handlePayClick = () => {
    if (loading.value) return;
    if (!props.phone || !props.amount) {
        message.value = { text: 'Tafadhali weka namba ya simu na kiasi', type: 'error' };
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
            force_status: forceStatus
        };

        if (env.isLive) {
            payload.live_credentials = {
                gateway: 'clickpesa',
                apiKey: props.cpClientId,
                apiSecret: props.cpApiKey,
                environment: 'production'
            };
        }

        const result = await axios.post('/api/payment', payload, {
            headers: {
                'Authorization': `Bearer ${props.apiKey}`,
                'X-API-Secret': props.apiSecret
            }
        });

        message.value = { text: `✓ Muamala umeanza: ${result.data.reference}`, type: 'success' };
        emit('onSuccess');
    } catch (e: any) {
        message.value = {
            text: e.response?.data?.error || 'Imeshindwa kuanzisha malipo.',
            type: 'error'
        };
    } finally {
        loading.value = false;
    }
};

const handleSimCancel = () => {
    showSimulator.value = false;
    message.value = { text: 'Muamala umeghairiwa.', type: 'error' };
};
</script>

<template>
    <div class="bg-white dark:bg-[#111114] rounded-3xl border border-black/5 dark:border-white/5 p-8 shadow-xl relative overflow-hidden h-full flex flex-col">
        <div class="flex-1 space-y-6 relative z-10">
            <!-- Header -->
            <div class="flex items-center gap-3">
                <span class="w-1.5 h-8 bg-emerald-500 rounded-full"></span>
                <div>
                    <h3 class="text-base font-black tracking-tight text-slate-900 dark:text-white uppercase">
                        {{ env.isLive ? 'Live' : 'Sandbox' }} Terminal
                    </h3>
                    <p class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{{ env.isLive ? 'Production Mode' : 'Simulation Mode' }}</p>
                </div>
                <div class="ml-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span class="text-[8px] font-black text-emerald-500 uppercase tracking-widest">{{ env.isLive ? 'LIVE' : 'SIM' }}</span>
                </div>
            </div>

            <!-- Credentials -->
            <div class="p-4 rounded-2xl border border-black/5 dark:border-white/5 bg-slate-50 dark:bg-white/5 space-y-3">
                <div class="space-y-1.5">
                    <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest">{{ env.isLive ? 'Client ID' : 'App Key' }}</label>
                    <input :value="env.isLive ? cpClientId : apiKey" @input="emit(env.isLive ? 'update:cpClientId' : 'update:apiKey', ($event.target as HTMLInputElement).value)" type="text" class="w-full bg-white dark:bg-black/30 border border-black/5 dark:border-white/10 rounded-xl p-3 text-[10px] font-mono outline-none focus:border-emerald-500/50 transition-all text-emerald-600 dark:text-emerald-400" />
                </div>
                <div class="space-y-1.5">
                    <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest">{{ env.isLive ? 'API Key' : 'App Secret' }}</label>
                    <input :value="env.isLive ? cpApiKey : apiSecret" @input="emit(env.isLive ? 'update:cpApiKey' : 'update:apiSecret', ($event.target as HTMLInputElement).value)" type="password" class="w-full bg-white dark:bg-black/30 border border-black/5 dark:border-white/10 rounded-xl p-3 text-[10px] font-mono outline-none focus:border-emerald-500/50 transition-all text-emerald-600 dark:text-emerald-400" />
                </div>
            </div>

            <!-- Payment Fields -->
            <div class="grid grid-cols-2 gap-3">
                <div class="space-y-1.5">
                    <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest">Namba ya Simu</label>
                    <input :value="phone" @input="emit('update:phone', ($event.target as HTMLInputElement).value)" type="text" class="w-full bg-slate-50 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl p-3.5 font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500/50 transition-all text-sm" placeholder="255XXXXXXXXX" />
                </div>
                <div class="space-y-1.5">
                    <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest">Kiasi (TZS)</label>
                    <input :value="amount" @input="emit('update:amount', Number(($event.target as HTMLInputElement).value))" type="number" class="w-full bg-slate-50 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl p-3.5 font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500/50 transition-all text-sm" placeholder="1,000" />
                </div>
            </div>

            <!-- Submit Button -->
            <button @click="handlePayClick" :disabled="loading" class="w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-500 hover:scale-[1.02] active:scale-95 disabled:opacity-50">
                <i v-if="loading" class="ti ti-loader-2 animate-spin text-base"></i>
                <i v-else class="ti ti-send text-base"></i>
                <span>{{ loading ? 'INATUMA...' : (env.isLive ? 'LIPA SASA' : 'JARIBIO') }}</span>
            </button>

            <!-- Message -->
            <div v-if="message" :class="`p-4 rounded-2xl text-xs font-bold flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-500'}`">
                <i class="ti text-sm" :class="message.type === 'success' ? 'ti-circle-check' : 'ti-alert-circle'"></i>
                <span>{{ message.text }}</span>
            </div>
        </div>

        <!-- USSD Simulator (Sandbox) -->
        <UssdSimulator :is-open="showSimulator" :amount="amount" app-name="UmojaPay" :reference="'SIM-' + Date.now()" @success="processActualPayment" @fail="showSimulator = false" @cancel="handleSimCancel" />
    </div>

</template>

<style scoped></style>
