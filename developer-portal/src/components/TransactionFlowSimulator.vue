<script setup lang="ts">
import { ref, onUnmounted, computed } from 'vue';

defineProps<{
  mode?: 'sandbox' | 'production'
}>();

const isRunning = ref(false);
const currentStep = ref(-1);

interface FlowStep {
  title: string;
  desc: string;
  fromNode: number; // Index of nodes array
  toNode: number;   // Index of nodes array
  nodeId: string;   // For highlighting the active component
}

const nodes = [
    { id: 'phone', label: 'Smartphone', icon: 'ti-device-mobile', color: 'from-blue-500 to-blue-700' },
    { id: 'sdk', label: 'UmojaPay SDK', icon: 'ti-box', color: 'from-emerald-500 to-emerald-700' },
    { id: 'gateway', label: 'Core Hub', icon: 'ti-server', color: 'from-slate-700 to-slate-900' },
    { id: 'clickpesa', label: 'Financial Bridge', icon: 'ti-vault', color: 'from-amber-500 to-amber-700' },
    { id: 'mno', label: 'Telco Tower', icon: 'ti-antenna', color: 'from-rose-500 to-rose-700' }
];

const flowSteps: FlowStep[] = [
    { title: 'Payment Init', desc: 'Customer submits payment on Handset', fromNode: 0, toNode: 0, nodeId: 'phone' },
    { title: 'SDK Validation', desc: 'UmojaPay SDK validating phone & signatures', fromNode: 0, toNode: 1, nodeId: 'sdk' },
    { title: 'Core Handshake', desc: 'Securely routing payload to UmojaPay Gateway', fromNode: 1, toNode: 2, nodeId: 'gateway' },
    { title: 'Bridge Auth', desc: 'Initiating secure tunnel with ClickPesa API', fromNode: 2, toNode: 3, nodeId: 'clickpesa' },
    { title: 'Telco Routing', desc: 'MNO Tower dispatching USSD Push', fromNode: 3, toNode: 4, nodeId: 'mno' },
    { title: 'Customer Ack', desc: 'Waiting for Customer PIN authorization', fromNode: 4, toNode: 0, nodeId: 'phone' },
    { title: 'Payment Confirmed', desc: 'MNO confirms success to Bridge', fromNode: 0, toNode: 4, nodeId: 'mno' },
    { title: 'Settlement Sync', desc: 'Syncing final state to Merchant Dashboard', fromNode: 4, toNode: 1, nodeId: 'sdk' }
];

let timer: any = null;

const startSimulation = () => {
    if (isRunning.value) return;
    isRunning.value = true;
    currentStep.value = 0;
    
    const run = (step: number) => {
        if (step < flowSteps.length) {
            currentStep.value = step;
            const current = flowSteps[step];
            const previous = step > 0 ? flowSteps[step - 1] : null;
            const jump = (previous && current && current.nodeId !== previous.nodeId) ? 2000 : 800;
            timer = setTimeout(() => run(step + 1), jump);
        } else {
            // Auto-reset after a short delay once finished
            setTimeout(() => {
                isRunning.value = false;
                currentStep.value = -1;
            }, 3000);
        }
    };
    run(0);
};

const resetSimulation = () => {
    if (timer) clearTimeout(timer);
    isRunning.value = false;
    currentStep.value = -1;
};

// Calculate packet position based on flow
const packetPosition = computed(() => {
    if (currentStep.value === -1 || !flowSteps[currentStep.value]) return { left: '10%', top: '50%' };
    const step = flowSteps[currentStep.value];
    if (!step) return { left: '10%', top: '50%' };
    
    const from = (step.fromNode / (nodes.length - 1)) * 90 + 5;
    const to = (step.toNode / (nodes.length - 1)) * 90 + 5;
    
    return {
        '--start-x': `${from}%`,
        '--end-x': `${to}%`
    };
});

onUnmounted(() => { if (timer) clearTimeout(timer); });
</script>

<template>
  <div class="master-infra-simulator bg-[#050507] rounded-[2.5rem] p-10 border border-white/5 shadow-2xl relative overflow-hidden text-left max-h-[600px]">
    
    <!-- Header -->
    <div class="flex justify-between items-center mb-16 relative z-10">
        <div class="flex items-center gap-4">
            <div class="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <i class="ti ti-route text-emerald-500 text-xl animate-pulse"></i>
            </div>
            <div>
                <h3 class="text-3xl font-black text-white tracking-tighter uppercase italic drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">Interactive <span class="text-emerald-500">Playground</span></h3>
                <p class="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em] mt-1">Transaction Lifecycle Simulator</p>
            </div>
        </div>
        <div class="flex gap-3">
            <button v-if="!isRunning" @click="startSimulation" class="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.15em] transition-all shadow-xl shadow-emerald-600/20 hover:scale-105">
                EXECUTE FLOW
            </button>
            <button v-else @click="resetSimulation" class="px-8 py-3 bg-rose-500/10 text-rose-500 rounded-2xl font-black text-xs uppercase tracking-[0.15em] transition-all">
                STOP
            </button>
        </div>
    </div>

    <!-- CANVAS WITH GUIDED PACKET -->
    <div class="relative h-[250px] flex items-center justify-between px-10 mb-12">
        <!-- Static Visual Guide Lines -->
        <div class="absolute inset-x-10 top-1/2 -translate-y-1/2 h-[2px] bg-white/5"></div>

        <div v-for="node in nodes" :key="node.id" class="relative flex flex-col items-center">
            <!-- Node Object -->
            <div :class="['relative transition-all duration-700 ease-out z-10', (currentStep >= 0 && flowSteps[currentStep]?.nodeId === node.id) ? 'scale-125 opacity-100' : 'opacity-20 scale-90 grayscale']">
                
                <!-- Glow Effect -->
                <div v-if="currentStep >= 0 && flowSteps[currentStep]?.nodeId === node.id" class="absolute -inset-10 bg-emerald-500/20 blur-[60px] rounded-full animate-pulse"></div>

                <!-- Object Interface -->
                <div :class="['w-24 h-28 rounded-3xl border-2 border-white/10 shadow-2xl bg-gradient-to-br flex flex-col items-center justify-center relative overflow-hidden transform-gpu', node.color, (currentStep >= 0 && flowSteps[currentStep]?.nodeId === node.id) ? 'rotate-y-12 shadow-emerald-500/20' : '']">
                    <i :class="['ti text-4xl text-white drop-shadow-lg mb-1', node.icon]"></i>
                    <span class="text-[8px] font-black text-white/40 uppercase tracking-widest">{{ node.id }}</span>
                    
                    <!-- Internal Progress LED -->
                    <div class="absolute bottom-2 flex gap-1">
                        <div v-for="i in 3" :key="i" :class="['w-1 h-1 rounded-full', (isRunning && currentStep >= 0 && flowSteps[currentStep]?.nodeId === node.id) ? 'bg-white animate-pulse' : 'bg-white/10']"></div>
                    </div>
                </div>

                <!-- Label -->
                <div class="mt-6 text-center">
                    <span class="text-[10px] font-black text-white uppercase tracking-widest block">{{ node.label }}</span>
                </div>

                <!-- Active Status Card (Floating) -->
                <div v-if="currentStep >= 0 && flowSteps[currentStep]?.nodeId === node.id" 
                     class="absolute -top-24 left-1/2 -translate-x-1/2 w-48 bg-emerald-600 p-4 rounded-2xl shadow-2xl animate-fade-up z-50 text-left border border-white/20">
                    <div class="flex items-center gap-2 mb-2">
                        <div class="w-2 h-2 rounded-full bg-white animate-ping"></div>
                        <p class="text-[9px] font-black text-white uppercase tracking-widest">{{ flowSteps[currentStep]?.title }}</p>
                    </div>
                    <p class="text-[10px] text-emerald-50 font-bold leading-tight line-clamp-2 italic">{{ flowSteps[currentStep]?.desc }}</p>
                </div>
            </div>
        </div>

        <!-- THE SMART DATA PACKET -->
        <div v-if="isRunning" 
             class="absolute w-8 h-8 z-50 animate-guided-packet flex items-center justify-center"
             :style="packetPosition">
             <div class="absolute inset-0 bg-emerald-500 rounded-lg blur-md animate-pulse"></div>
             <div class="relative w-6 h-6 bg-white rounded-lg flex items-center justify-center shadow-[0_0_20px_#fff] rotate-45">
                <i class="ti ti-bolt text-emerald-600 text-xs rotate-[-45deg]"></i>
             </div>
        </div>
    </div>

    <!-- CUMULATIVE HANDSHAKE LOGS -->
    <div class="bg-black/40 rounded-[2rem] p-8 border border-white/5 relative shadow-inner overflow-hidden">
        <div class="flex items-center justify-between mb-6">
            <p class="text-[11px] font-black text-slate-500 uppercase tracking-[0.5em]">Network.Execution.Stream</p>
            <div v-if="isRunning" class="text-emerald-500 font-mono text-[10px] animate-pulse">TRACE_...{{ currentStep + 1 }}/{{ flowSteps.length }}</div>
        </div>
        
        <div class="space-y-3 h-32 overflow-y-auto no-scrollbar font-mono">
            <div v-for="(step, idx) in flowSteps" :key="idx" 
                 :class="['flex gap-6 items-start transition-all duration-500', idx <= currentStep ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4']">
                <span class="text-slate-700 text-[11px] w-6 font-black shrink-0">#{{ (idx + 1).toString().padStart(2, '0') }}</span>
                <p class="text-[11px] font-bold tracking-tight">
                    <span class="text-white opacity-20 mr-3 uppercase">{{ step.title }}:</span>
                    <span class="text-slate-400 font-medium leading-relaxed">{{ step.desc }}</span>
                </p>
            </div>
        </div>
        <!-- Shadow Bottom Fade -->
        <div class="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#050507] to-transparent pointer-events-none"></div>
    </div>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }

.animate-guided-packet {
    top: 50%;
    margin-top: -16px;
    transition: left 3s cubic-bezier(0.45, 0.05, 0.55, 0.95);
    left: var(--end-x);
}

@keyframes guidedMove {
    from { left: var(--start-x); }
    to { left: var(--end-x); }
}

.animate-fade-up { animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
@keyframes fadeUp { from { opacity: 0; transform: translate(-50%, 30px); } to { opacity: 1; transform: translate(-50%, 0); } }

.rotate-y-12 { transform: rotateY(15deg) rotateX(10deg); }
</style>
