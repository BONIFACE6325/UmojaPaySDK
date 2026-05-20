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
const targetPin = ref(''); 
const status = ref<'input' | 'processing' | 'done'>('input');
const resultStatus = ref<'SUCCESS' | 'FAILED' | null>(null);

const generateRandomPin = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
};

watch(() => props.isOpen, (val) => {
    if (val) {
        status.value = 'input';
        pin.value = '';
        resultStatus.value = null;
        targetPin.value = generateRandomPin();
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
    await new Promise(r => setTimeout(r, 2000));
    
    resultStatus.value = pin.value === targetPin.value ? 'SUCCESS' : 'FAILED';
    status.value = 'done';

    await new Promise(r => setTimeout(r, 2000));
    emit('success', resultStatus.value);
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
                            
                            <!-- A. PIN INPUT STATE -->
                            <template v-if="status === 'input'">
                                <div class="flex-[0.8] flex flex-col items-center justify-center p-6 text-center">
                                    <div class="mb-4">
                                        <i class="ti ti-lock text-slate-400 dark:text-slate-600 text-2xl"></i>
                                    </div>
                                    <h1 class="text-base font-medium text-slate-900 dark:text-white tracking-tight mb-2">Enter PIN to Pay</h1>
                                    <p class="text-[11px] font-black text-emerald-500">TZS {{ Number(amount).toLocaleString() }}</p>

                                    <div class="relative flex items-center justify-center mt-10">
                                        <div class="flex justify-center gap-3">
                                            <div v-for="i in 4" :key="i" 
                                                 :class="`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${pin.length >= i ? 'bg-emerald-500 border-emerald-500 scale-110' : 'border-slate-200 dark:border-white/10'}`">
                                            </div>
                                        </div>
                                        <button v-if="pin.length > 0" @click="handleClear" class="absolute -right-8 p-1.5 text-slate-400 hover:text-rose-500">
                                            <i class="ti ti-x text-sm"></i>
                                        </button>
                                    </div>
                                    
                                    <div class="mt-6 px-3 py-1.5 bg-slate-100 dark:bg-white/5 rounded-full border border-black/5 dark:border-white/5">
                                        <span class="text-[9px] font-black text-slate-500 uppercase tracking-widest">Secret PIN: </span>
                                        <span class="text-[10px] font-mono font-black text-emerald-500 tracking-widest">{{ targetPin }}</span>
                                    </div>
                                </div>

                                <div class="flex-1 bg-slate-50 dark:bg-white/[0.02] border-t border-black/5 dark:border-white/5">
                                    <div class="grid grid-cols-3 gap-[1px] h-full bg-black/[0.03] dark:bg-white/5">
                                        <button v-for="n in 9" :key="n" @click="handleNumber(n)" 
                                                class="bg-white dark:bg-[#0c0c0e] hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-white text-xl font-medium transition-all active:bg-emerald-500 active:text-white">
                                            {{ n }}
                                        </button>
                                        <button @click="handleCancel" class="bg-white dark:bg-[#0c0c0e] text-rose-500 font-bold text-[10px] uppercase">CANCEL</button>
                                        <button @click="handleNumber(0)" class="bg-white dark:bg-[#0c0c0e] hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-white text-xl font-medium active:bg-emerald-500">0</button>
                                        <button @click="handleSubmit" :disabled="pin.length !== 4"
                                                class="bg-emerald-600 text-white font-black text-sm uppercase tracking-widest disabled:opacity-30 active:bg-emerald-700">OK</button>
                                    </div>
                                </div>
                            </template>

                            <!-- B. PROCESSING STATE -->
                            <div v-else-if="status === 'processing'" class="flex-1 flex flex-col items-center justify-center p-8">
                                <div class="w-14 h-14 border-4 border-emerald-500/10 border-t-emerald-500 rounded-full animate-spin mb-6"></div>
                                <p class="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Processing Payment...</p>
                            </div>

                            <!-- C. RESULT STATE -->
                            <div v-else-if="status === 'done'" class="flex-1 flex flex-col items-center justify-center p-8 animate-fade-in">
                                <div v-if="resultStatus === 'SUCCESS'" class="flex flex-col items-center text-center">
                                    <div class="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-xl shadow-emerald-500/20 mb-6 animate-bounce-subtle">
                                        <i class="ti ti-check text-white text-4xl"></i>
                                    </div>
                                    <h2 class="text-xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">SUCCESS</h2>
                                    <p class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-2">Transaction Completed</p>
                                </div>
                                <div v-else class="flex flex-col items-center text-center">
                                    <div class="w-20 h-20 bg-rose-500 rounded-full flex items-center justify-center shadow-xl shadow-rose-500/20 mb-6 animate-shake">
                                        <i class="ti ti-x text-white text-4xl"></i>
                                    </div>
                                    <h2 class="text-xl font-black text-rose-500 tracking-tighter uppercase">FAILED</h2>
                                    <p class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-2">Invalid PIN</p>
                                </div>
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
.animate-phone-up { animation: phoneUp 0.5s cubic-bezier(0.23, 1, 0.32, 1); }
.animate-fade-in { animation: fadeIn 0.4s ease-out; }
@keyframes phoneUp { from { transform: translateY(80px) scale(0.95); opacity: 0; } to { transform: translateY(0) scale(1); opacity: 1; } }
@keyframes fadeIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
.animate-bounce-subtle { animation: bounceSubtle 1s infinite ease-in-out; }
@keyframes bounceSubtle { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
.animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
@keyframes shake { 10%, 90% { transform: translateX(-1px); } 20%, 80% { transform: translateX(2px); } 30%, 50%, 70% { transform: translateX(-4px); } 40%, 60% { transform: translateX(4px); } }
</style>
