<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{
    isOpen: boolean;
    amount: number;
    appName: string;
    reference: string;
}>();

const emit = defineEmits(['success', 'fail', 'cancel']);

const pin = ref('');
const status = ref<'input' | 'processing' | 'notifying' | 'done'>('input');
const flowStep = ref(0);

const flowSteps = [
    { title: 'Tigo Pesa', desc: 'Inasubiri uthibitisho...', icon: 'ti-arrows-transfer-down' },
    { title: 'ClickPesa', desc: 'Inapokea malipo...', icon: 'ti-cloud-download' },
    { title: 'UmojaPay', desc: 'Inakamilisha muamala...', icon: 'ti-check' }
];

watch(() => props.isOpen, (val) => {
    if (val) {
        status.value = 'input';
        pin.value = '';
        flowStep.value = 0;
    }
});

const handleNumber = (n: number) => {
    if (pin.value.length < 4) pin.value += n;
};

const handleClear = () => {
    pin.value = pin.value.slice(0, -1);
};

const handleSubmit = async () => {
    if (pin.value.length !== 4) return;
    
    status.value = 'processing';
    await new Promise(r => setTimeout(r, 1500));
    
    status.value = 'notifying';
    for (let i = 0; i < flowSteps.length; i++) {
        flowStep.value = i;
        await new Promise(r => setTimeout(r, 1200));
    }
    
    emit('success', pin.value === '0000' ? 'FAILED' : 'SUCCESS');
};

const handleCancel = () => {
    emit('cancel');
};
</script>

<template>
    <Teleport to="body">
        <Transition name="fade">
            <div v-if="isOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-md bg-black/60">
                
                <!-- PHONE FRAME -->
                <div class="relative w-[320px] h-[660px] bg-[#0c0c0e] rounded-[3.5rem] p-2.5 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.9)] border border-white/10 overflow-hidden animate-phone-up">
                    
                    <!-- NOTCH -->
                    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-7 bg-[#0c0c0e] rounded-b-[1.5rem] z-[60] flex items-center justify-center">
                        <div class="w-12 h-1 bg-white/10 rounded-full"></div>
                    </div>

                    <!-- INNER SCREEN -->
                    <div class="w-full h-full bg-white dark:bg-[#0c0c0e] rounded-[2.8rem] overflow-hidden flex flex-col relative">
                        
                        <!-- 1. STATUS BAR -->
                        <div class="h-12 px-8 flex items-center justify-between text-slate-900 dark:text-white pt-4 z-10">
                            <span class="text-[11px] font-black">14:55</span>
                            <div class="flex items-center gap-2">
                                <i class="ti ti-chart-bar text-[11px]"></i>
                                <i class="ti ti-wifi text-[11px]"></i>
                                <i class="ti ti-battery-4 text-[12px]"></i>
                            </div>
                        </div>

                        <!-- 2. MAIN CONTENT -->
                        <div class="flex-1 flex flex-col relative">
                            
                            <template v-if="status === 'input'">
                                <!-- SCREEN TOP -->
                                <div class="flex-[0.8] flex flex-col items-center justify-center p-6 text-center">
                                    <div class="mb-4">
                                        <i class="ti ti-lock text-slate-400 dark:text-slate-600 text-2xl"></i>
                                    </div>
                                    
                                    <h2 class="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Secure Checkout</h2>
                                    <h1 class="text-base font-medium text-slate-900 dark:text-white tracking-tight mb-2">Enter PIN to Pay</h1>
                                    
                                    <p class="text-[11px] font-black text-emerald-500">
                                        TZS {{ Number(amount).toLocaleString() }}
                                    </p>

                                    <!-- PIN DOTS -->
                                    <div class="flex justify-center gap-3 mt-10">
                                        <div v-for="i in 4" :key="i" 
                                             :class="`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${pin.length >= i ? 'bg-emerald-500 border-emerald-500 scale-110' : 'border-slate-200 dark:border-white/10'}`">
                                        </div>
                                    </div>
                                </div>

                                <!-- KEYBOARD SECTION (Sharp Corners) -->
                                <div class="flex-1 bg-slate-50 dark:bg-white/[0.02] border-t border-black/5 dark:border-white/5">
                                    <div class="grid grid-cols-3 gap-[1px] h-full bg-black/[0.03] dark:bg-white/5">
                                        <button v-for="n in 9" :key="n" @click="handleNumber(n)" 
                                                class="bg-white dark:bg-[#0c0c0e] hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-white text-xl font-medium transition-all active:bg-emerald-500 active:text-white">
                                            {{ n }}
                                        </button>
                                        <button @click="handleCancel" class="bg-white dark:bg-[#0c0c0e] text-rose-500 font-bold text-[10px] uppercase tracking-tighter active:bg-rose-500 active:text-white">
                                            GHAIRI
                                        </button>
                                        <button @click="handleNumber(0)" class="bg-white dark:bg-[#0c0c0e] hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-white text-xl font-medium active:bg-emerald-500 active:text-white">
                                            0
                                        </button>
                                        <!-- THE OK BUTTON -->
                                        <button @click="handleSubmit" :disabled="pin.length !== 4"
                                                class="bg-emerald-600 text-white font-black text-sm uppercase tracking-widest disabled:opacity-30 active:bg-emerald-700">
                                            OK
                                        </button>
                                        <!-- Extra row for Backspace if needed, or we can replace GHAIRI/OK -->
                                        <div class="col-span-3 h-12 flex items-center justify-center bg-white dark:bg-[#0c0c0e]">
                                             <button @click="handleClear" class="w-full h-full text-slate-400 hover:text-emerald-500 transition-colors">
                                                <i class="ti ti-backspace text-xl"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </template>

                            <!-- PROCESSING STATES -->
                            <div v-else class="flex-1 flex flex-col items-center justify-center p-8">
                                <template v-if="status === 'processing'">
                                    <div class="w-12 h-12 border-4 border-emerald-500/10 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
                                    <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Processing</p>
                                </template>

                                <template v-else-if="status === 'notifying'">
                                    <div class="relative w-20 h-20 mb-10">
                                        <div class="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping"></div>
                                        <div class="relative w-20 h-20 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-500/20">
                                            <i :class="`ti ${flowSteps[flowStep]?.icon} text-white text-3xl`"></i>
                                        </div>
                                    </div>
                                    <div class="text-center space-y-2">
                                        <h3 class="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter">{{ flowSteps[flowStep]?.title }}</h3>
                                        <p class="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">{{ flowSteps[flowStep]?.desc }}</p>
                                    </div>
                                    <div class="flex gap-1.5 mt-8">
                                        <div v-for="(_, i) in flowSteps" :key="i" 
                                             :class="`w-1.5 h-1.5 rounded-full transition-all duration-500 ${i === flowStep ? 'bg-emerald-500 w-5' : 'bg-slate-200 dark:bg-white/10'}`"></div>
                                    </div>
                                </template>
                            </div>

                        </div>

                        <!-- HOME INDICATOR -->
                        <div class="h-6 flex justify-center items-center">
                            <div class="w-20 h-1 bg-slate-200 dark:bg-white/10 rounded-full"></div>
                        </div>
                    </div>
                </div>

            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.animate-phone-up {
    animation: phoneUp 0.5s cubic-bezier(0.23, 1, 0.32, 1);
}

@keyframes phoneUp {
    from { transform: translateY(80px) scale(0.95); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
}
</style>
