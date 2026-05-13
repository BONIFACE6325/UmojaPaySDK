<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{
    amount: number;
    appName: string;
    reference: string;
    isOpen: boolean;
}>();

const emit = defineEmits(['success', 'fail', 'cancel']);

const pin = ref('');
const expectedPin = ref('1234');
const status = ref<'notifying' | 'input' | 'processing' | 'success' | 'failed' | 'cancelled'>('notifying');
const errorMessage = ref('');

// Generate random PIN whenever the simulator opens
import { watch } from 'vue';
watch(() => props.isOpen, (newVal) => {
    if (newVal) {
        expectedPin.value = Math.floor(1000 + Math.random() * 9000).toString();
        status.value = 'notifying';
        pin.value = '';
        errorMessage.value = '';
        
        // Auto-transition from notification to phone after 5 seconds (Requested)
        setTimeout(() => {
            if (status.value === 'notifying' && props.isOpen) {
                status.value = 'input';
            }
        }, 5000);
    }
});

const handleKey = (key: string) => {
    if (status.value !== 'input') return;
    
    if (key === 'C') {
        pin.value = '';
    } else if (key === 'OK') {
        submitPin();
    } else {
        if (pin.value.length < 4) {
            pin.value += key;
        }
    }
};

const submitPin = () => {
    if (pin.value.length < 4) return;
    
    status.value = 'processing';
    
    setTimeout(() => {
        if (pin.value === expectedPin.value) {
            status.value = 'success';
            // Wait 2s to show success then emit
            setTimeout(() => emit('success', 'SUCCESS'), 2000);
        } else {
            status.value = 'failed';
            errorMessage.value = 'Invalid PIN. Access Denied.';
            // Wait 3s (longer) to ensure user sees the RED screen before it closes
            setTimeout(() => emit('success', 'FAILED'), 3000);
        }
    }, 1500);
};

const cancelTransaction = () => {
    status.value = 'cancelled';
    setTimeout(() => emit('success', 'FAILED'), 1500);
};
</script>

<template>
    <div v-if="isOpen" class="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
        
        <!-- Step 1: Small Elegant Notification Card (5 seconds) -->
        <div v-if="status === 'notifying'" class="bg-white/90 backdrop-blur-2xl border border-white p-8 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] text-center max-w-[280px] animate-scale-in">
            <div class="relative w-16 h-16 mx-auto mb-6">
                <div class="absolute inset-0 bg-blue-500/20 rounded-full animate-ping"></div>
                <div class="relative w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
                    <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
            </div>
            <h3 class="text-xl font-black text-slate-900 mb-2">Sending Request</h3>
            <p class="text-slate-500 text-[11px] font-bold leading-relaxed mb-6">We're initiating the USSD push to your handset...</p>
            
            <!-- Small Progress Bar (5s) -->
            <div class="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-blue-600 animate-progress"></div>
            </div>
        </div>

        <!-- Step 2: The Seamless Handset -->
        <div v-else class="relative w-[320px] h-[640px] bg-[#0d0d0f] rounded-[3.5rem] border-[6px] border-[#1c1c21] shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden animate-slide-up">
            <!-- Camera & Notch -->
            <div class="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#1c1c21] rounded-b-2xl z-[70] flex items-center justify-center">
                <div class="w-2 h-2 rounded-full bg-[#0d0d0f] mr-4"></div>
                <div class="w-10 h-1 bg-[#2a2a31] rounded-full"></div>
            </div>

            <!-- Screen Content -->
            <div class="h-full flex flex-col bg-white relative">
                <!-- Status Bar -->
                <div class="pt-2 px-8 flex justify-between items-center z-[60]">
                    <span class="text-[10px] font-bold text-slate-900">12:45</span>
                    <div class="flex items-center space-x-1.5">
                        <svg class="w-3 h-3 text-slate-900" fill="currentColor" viewBox="0 0 24 24"><path d="M2 22h20V2z"/></svg>
                        <div class="flex items-center">
                            <span class="text-[9px] font-black text-slate-900 mr-1">98%</span>
                            <svg class="w-4 h-4 text-slate-900 rotate-90" fill="currentColor" viewBox="0 0 24 24"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"/></svg>
                        </div>
                    </div>
                </div>

                <!-- Expected PIN Hint - Moved higher and adjusted z-index -->
                <div class="absolute top-10 left-0 w-full flex justify-center z-[80]">
                    <div class="bg-blue-600 px-4 py-1.5 rounded-full border border-blue-500 shadow-xl">
                        <span class="text-[10px] text-white font-black uppercase tracking-[0.2em]">SECRET PIN: <span class="text-yellow-300">{{ expectedPin }}</span></span>
                    </div>
                </div>

                <div class="flex-1 flex flex-col items-center justify-center text-center px-6">
                    <div v-if="status === 'input'" class="animate-fade-in w-full mt-12">
                        <div class="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg class="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                        </div>
                        <h4 class="text-slate-900 text-lg font-black mb-1">Authorization</h4>
                        <p class="text-slate-500 text-[10px] font-bold leading-relaxed mb-6">
                            Enter PIN for {{ appName }}<br/>
                            <span class="text-blue-600 text-base font-black">TZS {{ amount.toLocaleString() }}</span>
                        </p>

                        <!-- PIN Input Dots -->
                        <div class="flex justify-center space-x-3 mb-6">
                            <div v-for="i in 4" :key="i" 
                                 :class="`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${pin.length >= i ? 'bg-slate-900 border-slate-900 scale-110' : 'border-slate-200 bg-slate-50'}`">
                            </div>
                        </div>
                    </div>

                    <div v-else-if="status === 'processing'" class="animate-pulse">
                        <div class="w-14 h-14 border-[5px] border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                        <p class="text-slate-900 font-black uppercase tracking-widest text-[10px]">Verifying PIN...</p>
                    </div>

                    <div v-else-if="status === 'success'" class="animate-scale-in text-center">
                        <div class="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/20">
                            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <h4 class="text-slate-900 text-xl font-black mb-1">Success!</h4>
                        <p class="text-slate-500 text-[11px] font-bold">Transaction Confirmed</p>
                    </div>

                    <div v-else-if="status === 'cancelled' || status === 'failed'" class="animate-scale-in text-center">
                        <div class="w-16 h-16 bg-rose-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-rose-500/20">
                            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </div>
                        <h4 class="text-slate-900 text-xl font-black mb-1">{{ status === 'cancelled' ? 'Cancelled' : 'Failed' }}</h4>
                        <p class="text-slate-500 text-[11px] font-bold">{{ errorMessage || 'Request Aborted' }}</p>
                    </div>
                </div>

                <!-- Seamless Keypad Area -->
                <div v-if="status === 'input'" class="bg-[#0d0d0f] pt-8 pb-10 px-8 shadow-[0_-10px_40px_rgba(0,0,0,0.1)]">
                    <div class="grid grid-cols-3 gap-3">
                        <button v-for="n in ['1','2','3','4','5','6','7','8','9','C','0','OK']" 
                                :key="n"
                                @click="handleKey(n)"
                                :class="`h-14 rounded-2xl font-black text-xl transition-all active:scale-90 ${n === 'OK' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : n === 'C' ? 'bg-white/5 text-rose-500' : 'bg-white/5 text-white hover:bg-white/10'}`">
                            {{ n }}
                        </button>
                    </div>
                    
                    <div class="flex justify-center mt-6">
                        <button @click="cancelTransaction" class="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-rose-500 transition-colors">
                            Cancel & Exit
                        </button>
                    </div>
                </div>
            </div>

            <!-- Home Indicator -->
            <div class="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-white/10 rounded-full"></div>
        </div>
    </div>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.3s ease-out; }
.animate-scale-in { animation: scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
.animate-slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
.animate-progress { animation: progress 5s linear forwards; }

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes scaleIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
@keyframes slideUp { from { opacity: 0; transform: translateY(100px); } to { opacity: 1; transform: translateY(0); } }
@keyframes progress { from { width: 0%; } to { width: 100%; } }
</style>
