<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const props = defineProps<{
  showSidebar?: boolean;
}>();

const copiedId = ref<string | null>(null);
const activeSection = ref('section3');

const sections = [
  { id: 'section3', title: '3. Introduction' },
  { id: 'section4', title: '4. How it Works' },
  { id: 'section5', title: '5. Prerequisites' },
  { id: 'section6', title: '6. Installation' },
  { id: 'section7', title: '7. First Payment' },
  { id: 'section8', title: '8. Providers' },
  { id: 'section9', title: '9. Lifecycle' },
  { id: 'section10', title: '10. Callbacks' },
  { id: 'section11', title: '11. Errors' },
  { id: 'section12', title: '12. Production' },
  { id: 'section13', title: '13. TypeScript' },
  { id: 'section14', title: '14. Structure' },
  { id: 'section15', title: '15. Security' },
  { id: 'section16', title: '16. FAQ' },
  { id: 'section17', title: '17. Path' },
  { id: 'section18', title: '18. Summary' },
];

const copyToClipboard = (text: string, id: string) => {
  navigator.clipboard.writeText(text).then(() => {
    copiedId.value = id;
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = null;
    }, 2000);
  });
};

const highlightedSection = ref<string | null>(null);

const scrollTo = (id: string) => {
  activeSection.value = id;
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // Trigger highlight animation after scroll (approximate delay)
    // Using a slightly longer delay (800ms) to ensure smooth scroll finishes
    setTimeout(() => {
      highlightedSection.value = id;
      setTimeout(() => {
        if (highlightedSection.value === id) highlightedSection.value = null;
      }, 2500); // Highlight stays for 2.5s
    }, 800);
  }
};

onMounted(() => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        activeSection.value = entry.target.id;
      }
    });
  }, { threshold: 0.2 });

  sections.forEach((s) => {
    const el = document.getElementById(s.id);
    if (el) observer.observe(el);
  });

  // Handle initial hash
  if (route.hash) {
    scrollTo(route.hash.replace('#', ''));
  }
});

// Watch for hash changes (e.g. from sidebar clicks)
watch(() => route.hash, (newHash) => {
  if (newHash) {
    scrollTo(newHash.replace('#', ''));
  }
});

defineExpose({ scrollTo });
</script>

<template>
  <div class="flex flex-col lg:flex-row gap-12">
    
    <!-- Optional Sidebar (Visible only if showSidebar is true) -->
    <aside v-if="showSidebar" class="lg:w-64 flex-shrink-0 lg:sticky lg:top-24 h-fit hidden lg:block">
      <h4 class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-6 px-4">Jump to Section</h4>
      <nav class="space-y-1">
        <button 
          v-for="s in sections" 
          :key="s.id"
          @click="scrollTo(s.id)"
          class="w-full text-left px-4 py-2 rounded-xl text-xs font-bold transition-all border border-transparent"
          :class="activeSection === s.id ? 'bg-emerald-600/10 text-emerald-600 border-emerald-600/20' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'"
        >
          {{ s.title }}
        </button>
      </nav>
    </aside>

    <!-- Main Content -->
    <div class="flex-1 space-y-32 pb-40">
      
      <!-- SECTION 3: Introduction -->
      <section id="section3" class="space-y-6 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section3' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-[10px] font-black text-purple-500 uppercase tracking-widest">
          <span>Section 3</span>
          <span class="w-1 h-1 rounded-full bg-emerald-500"></span>
          <span>Intro</span>
        </div>
        <h2 class="text-4xl font-black font-poppins text-slate-900">3. Introduction</h2>
        <div class="prose max-w-none space-y-4 font-medium text-slate-600 leading-relaxed text-lg">
          <p>
            UmojaPay is a high-performance SDK that allows developers to send and receive payments from all Tanzanian mobile money providers using a single API.
          </p>
          <p>
            In Tanzania, every mobile network (MNO) like Vodacom or Tigo has its own complex API. Dealing with them one by one is a nightmare for students and startups. UmojaPay solves this by giving you **one library** that talks to everyone.
          </p>
        </div>
      </section>

      <!-- SECTION 4: Conceptual Overview -->
      <section id="section4" class="space-y-10 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section4' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">4. How UmojaPay Works</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="p-8 rounded-3xl border border-red-500/10 bg-red-500/[0.02]">
            <h4 class="text-red-500 font-black text-sm uppercase tracking-widest mb-4">Without UmojaPay</h4>
            <ul class="space-y-3 text-xs opacity-60 font-bold">
              <li class="flex items-center"><span class="mr-2">❌</span> Multiple Different APIs</li>
              <li class="flex items-center"><span class="mr-2">❌</span> Different auth credentials</li>
              <li class="flex items-center"><span class="mr-2">❌</span> Constant maintenance</li>
              <li class="flex items-center"><span class="mr-2">❌</span> Painful learning curve</li>
            </ul>
          </div>
          <div class="p-8 rounded-3xl border border-green-500/10 bg-green-500/[0.02]">
            <h4 class="text-green-500 font-black text-sm uppercase tracking-widest mb-4">With UmojaPay</h4>
            <ul class="space-y-3 text-xs opacity-80 font-bold">
              <li class="flex items-center"><span class="mr-2">✅</span> One SDK, One API Key</li>
              <li class="flex items-center"><span class="mr-2">✅</span> Unified Request Structure</li>
              <li class="flex items-center"><span class="mr-2">✅</span> Telco logic hidden internally</li>
              <li class="flex items-center"><span class="mr-2">✅</span> Focus 100% on your product</li>
            </ul>
          </div>
        </div>
        <div class="p-10 rounded-[2.5rem] bg-slate-50 border border-slate-100 text-center shadow-inner relative overflow-hidden">
           <!-- Light ray effect -->
           <div class="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-emerald-500/5 to-transparent skew-x-12 blur-3xl pointer-events-none"></div>
           
           <div class="flex flex-wrap items-center justify-center gap-6 text-[10px] font-black uppercase tracking-tighter text-slate-400 relative z-10">
              <div class="flex flex-col items-center gap-2">
                 <div class="w-12 h-20 bg-slate-800 rounded-xl border-2 border-slate-700 relative shadow-2xl flex flex-col items-center justify-between py-2 group-hover:scale-110 transition-transform">
                    <div class="w-8 h-1 bg-slate-700 rounded-full"></div>
                    <div class="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-[8px] text-blue-400">P</div>
                    <div class="w-2 h-2 rounded-full bg-slate-700"></div>
                 </div>
                 <span class="text-[9px]">User Phone</span>
              </div>

              <svg class="w-6 h-6 text-slate-300 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              
              <div class="px-4 py-2 bg-white border border-slate-100 rounded-2xl shadow-sm font-bold text-slate-600">Your App</div>
              
              <svg class="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              
              <div class="flex flex-col items-center">
                  <div class="px-6 py-3 bg-emerald-600 text-white rounded-2xl shadow-xl shadow-emerald-500/20 relative group">
                      <span class="relative z-10">UmojaPay SDK</span>
                      <div class="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                  <span class="text-[8px] mt-2 normal-case font-black text-emerald-600 tracking-widest">SINGLE CONNECTION</span>
              </div>
              
              <svg class="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              
              <div class="grid grid-cols-2 gap-2">
                  <div class="px-3 py-2 bg-white border border-slate-100 rounded-xl text-[9px] shadow-sm flex items-center space-x-2">
                     <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                     <span>Vodacom</span>
                  </div>
                  <div class="px-3 py-2 bg-white border border-slate-100 rounded-xl text-[9px] shadow-sm flex items-center space-x-2">
                     <span class="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                     <span>Tigo</span>
                  </div>
                  <div class="px-3 py-2 bg-white border border-slate-100 rounded-xl text-[9px] shadow-sm flex items-center space-x-2">
                     <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                     <span>Airtel</span>
                  </div>
                  <div class="px-3 py-2 bg-orange-600 text-white rounded-xl text-[9px] shadow-lg shadow-orange-500/20 flex items-center space-x-2 font-black">
                     <span class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                     <span>Halotel</span>
                  </div>
              </div>
           </div>
        </div>
      </section>

      <!-- SECTION 5: Prerequisites -->
      <section id="section5" class="space-y-6 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section5' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">5. Prerequisites</h2>
        <p class="opacity-60 font-medium">Keep it simple. You only need these to start:</p>
        <ul class="space-y-4">
           <li v-for="p in ['Node.js (v18+)', 'npm or yarn', 'Basic JavaScript knowledge']" :key="p" class="flex items-center space-x-3 text-sm font-bold opacity-80">
              <span class="w-2 h-2 rounded-full bg-purple-500"></span>
              <span>{{ p }}</span>
           </li>
        </ul>
        <div class="p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
           <p class="text-[10px] font-black text-blue-400 uppercase tracking-widest">Note for Beginners</p>
           <p class="text-xs opacity-60 mt-1">You do NOT need MNO credentials yet. That's what the sandbox is for!</p>
        </div>
      </section>

      <!-- SECTION 6: Installation -->
      <section id="section6" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section6' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">6. Installation</h2>
        <div class="space-y-6">
           <div class="p-6 rounded-2xl bg-white border border-slate-200 flex items-center justify-between group h-20 shadow-sm">
              <code class="text-emerald-600 font-mono font-bold text-lg">npm install @umojapay/sdk</code>
              <button 
                @click="copyToClipboard('npm install @umojapay/sdk', 'i1')"
                class="p-2 rounded-lg transition-all"
                :class="copiedId === 'i1' ? 'bg-emerald-500/20 text-emerald-600' : 'bg-slate-50 text-slate-400 opacity-0 group-hover:opacity-100'"
              >
                <svg v-if="copiedId === 'i1'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
              </button>
           </div>
           <p class="text-xs text-slate-400 font-bold italic">Remember: Install this locally in your project folder, not globally.</p>
        </div>
      </section>

      <!-- SECTION 7: First Payment -->
      <section id="section7" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section7' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-4xl font-black font-poppins text-slate-900">7. First Payment (Sandbox)</h2>
        <div class="p-6 rounded-2xl bg-yellow-500/5 border border-yellow-500/10">
           <p class="text-sm font-bold text-yellow-500 opacity-80">
              "Sandbox" means we are playing in a safe environment. No real money moves, and you don't need real MNO accounts. Use this for all your testing.
           </p>
        </div>

        <div class="p-6 rounded-2xl bg-purple-500/5 border border-purple-500/10 mb-6">
           <p class="text-sm font-bold text-purple-400 opacity-90 flex items-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              Auto-Detection: You don't need to specify the provider! The system automatically detects it from your phone number prefix.
           </p>
        </div>

        <div class="relative group">
           <div class="absolute -inset-1 bg-emerald-600 rounded-[2rem] blur opacity-5 group-hover:opacity-10 transition"></div>
           <div class="relative rounded-[2rem] bg-[#020617] border border-white/5 overflow-hidden shadow-2xl">
              <div class="px-8 py-4 bg-white/[0.02] border-b border-white/5 flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                 <span>index.js</span>
                 <button @click="copyToClipboard('// JS SDK Example...', 'c7')" class="hover:text-white transition-colors">
                    {{ copiedId === 'c7' ? 'Copied!' : 'Copy Example' }}
                 </button>
              </div>
              <pre class="p-10 text-[13px] text-blue-300 font-mono leading-relaxed overflow-x-auto"><code><span class="text-gray-500">// 1. Load the SDK</span>
const { UmojaPay } = require('umojapay');

<span class="text-gray-500">// 2. Connect to Sandbox</span>
const umoja = new UmojaPay({
  environment: "sandbox",
  apiKey: "umojapay_sandbox_demo",
  apiSecret: "sk_sandbox_demo"
});

<span class="text-gray-500">// 3. Request Payment (provider auto-detected!)</span>
async function test() {
  const res = await umoja.requestPayment({
    phone: "255754123456", <span class="text-gray-500">// Vodacom → auto-detects mpesa</span>
    amount: 5000,
    reference: "MY_ORDER_1"
  });
  console.log(res);
}

test();</code></pre>
           </div>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold opacity-70">
           <div class="p-4 rounded-xl bg-white/5"><span class="text-purple-500">phone</span>: Always use 255 format.</div>
           <div class="p-4 rounded-xl bg-white/5"><span class="text-purple-500">amount</span>: Must be a positive number.</div>
        </div>
      </section>

      <!-- SECTION 8: Providers -->
      <section id="section8" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section8' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">8. Supported Providers</h2>
        <p class="text-slate-600 font-medium">Only the <code>provider</code> value changes. Your application logic stays identical for all networks.</p>
        <div class="overflow-hidden rounded-3xl border border-slate-100 bg-slate-50 shadow-sm">
           <table class="w-full text-left text-sm font-bold">
              <thead class="bg-white/5">
                 <tr class="text-[10px] uppercase tracking-widest text-gray-500">
                    <th class="px-8 py-4">Network</th>
                    <th class="px-8 py-4">Key Value</th>
                 </tr>
              </thead>
              <tbody class="divide-y divide-white/5">
                 <tr v-for="p in [
                    {n: 'Vodacom M-Pesa', v: 'mpesa'},
                    {n: 'Tigo Pesa', v: 'tigopesa'},
                    {n: 'Airtel Money', v: 'airtel'},
                    {n: 'Halotel Money', v: 'halotel'},
                 ]" :key="p.v">
                    <td class="px-8 py-5 opacity-80">{{ p.n }}</td>
                    <td class="px-8 py-5 text-purple-400 font-mono">{{ p.v }}</td>
                 </tr>
              </tbody>
           </table>
        </div>
      </section>

      <!-- SECTION 9: Lifecycle -->
      <section id="section9" class="space-y-12">
        <div class="space-y-4">
           <h2 class="text-3xl font-extrabold font-poppins text-slate-900 mb-4 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section9' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">9. Transaction Lifecycle</h2>
           <p class="text-slate-600 leading-relaxed font-medium">Standard flow for all Tanzanian mobile payments:</p>
        </div>
        <!-- Sequence Diagram -->
        <div class="p-10 rounded-[2.5rem] bg-white border border-slate-100 shadow-xl overflow-x-auto no-scrollbar relative min-w-[600px]">
           <!-- Lifelines Background -->
           <div class="absolute inset-0 flex justify-between px-20 pointer-events-none">
              <div class="w-px h-full border-l-2 border-dashed border-slate-100"></div>
              <div class="w-px h-full border-l-2 border-dashed border-slate-100"></div>
              <div class="w-px h-full border-l-2 border-dashed border-slate-100"></div>
           </div>

           <!-- Actor Headers -->
           <div class="flex justify-between items-center mb-12 relative z-10 px-10">
              <div class="w-32 py-3 rounded-2xl bg-slate-900 text-white text-[10px] font-black uppercase text-center shadow-lg">Merchant App</div>
              <div class="w-32 py-3 rounded-2xl bg-emerald-600 text-white text-[10px] font-black uppercase text-center shadow-lg">UmojaPay (PG)</div>
              <div class="w-32 py-3 rounded-2xl bg-blue-600 text-white text-[10px] font-black uppercase text-center shadow-lg">Telco (MNO)</div>
           </div>

           <!-- Flow Steps -->
           <div class="space-y-10 relative z-10">
              
              <!-- Step 1: Request -->
              <div class="relative h-8 flex items-center">
                 <div class="absolute left-[80px] right-[50%] h-px bg-slate-200"></div>
                 <div class="absolute right-[50%] -translate-y-1/2 translate-x-1 font-black text-[9px] text-emerald-600 bg-white px-2">1. Initiate Payment(Amount, Phone)</div>
                 <div class="absolute right-[50%] w-2 h-2 border-t-2 border-r-2 border-slate-200 rotate-45"></div>
              </div>

              <!-- Step 2: Verification -->
              <div class="relative h-8 flex items-center">
                 <div class="absolute left-[50%] right-[80px] h-px bg-slate-200"></div>
                 <div class="absolute left-[50%] -translate-y-1/2 translate-x-4 font-black text-[9px] text-blue-600 bg-white px-2">2. Process Carrier Request</div>
                 <div class="absolute right-[80px] w-2 h-2 border-t-2 border-r-2 border-slate-200 rotate-45"></div>
              </div>

              <!-- Step 3: USSD Push -->
              <div class="relative h-8 flex items-center">
                 <div class="absolute left-[50%] right-[80px] h-px bg-slate-200 flex items-center justify-center">
                    <div class="px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-[8px] font-black text-amber-600 uppercase tracking-widest animate-pulse">USSD PUSH / PIN Prompt</div>
                 </div>
                 <div class="absolute left-[80px] right-[50%] h-px border-t-2 border-dashed border-slate-200"></div>
                 <div class="absolute left-[80px] w-2 h-2 border-b-2 border-l-2 border-slate-200 rotate-45"></div>
              </div>

              <!-- Step 4: Callback -->
              <div class="relative h-8 flex items-center translate-y-4">
                 <div class="absolute left-[50%] right-[80px] h-px bg-slate-200"></div>
                 <div class="absolute left-[50%] -translate-y-1/2 translate-x-4 font-black text-[9px] text-indigo-600 bg-white px-2">3. Payment Confirmation</div>
                 <div class="absolute left-[50%] w-2 h-2 border-b-2 border-l-2 border-slate-200 rotate-45"></div>
              </div>

              <!-- Step 5: Webhook -->
              <div class="relative h-8 flex items-center">
                 <div class="absolute left-[80px] right-[50%] h-px bg-emerald-500/20"></div>
                 <div class="absolute left-[80px] right-[50%] flex justify-center translate-y-4">
                    <span class="px-4 py-1.5 bg-emerald-600 text-white text-[8px] font-black rounded-lg shadow-lg">WEBHOOK: NOTIFY_SUCCESS</span>
                 </div>
                 <div class="absolute left-[80px] w-2 h-2 border-b-2 border-l-2 border-emerald-300 rotate-45"></div>
              </div>

           </div>

           <!-- Actor Footers -->
           <div class="flex justify-between items-center mt-20 relative z-10 px-10">
              <div class="w-32 h-2 rounded-full bg-slate-100"></div>
              <div class="w-32 h-2 rounded-full bg-slate-100"></div>
              <div class="w-32 h-2 rounded-full bg-slate-100"></div>
           </div>
        </div>
      </section>

      <!-- SECTION 10: Callbacks -->
      <section id="section10" class="space-y-8">
        <h2 class="text-3xl font-extrabold font-poppins text-slate-900 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section10' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">10. Callbacks / Webhooks</h2>
        <div class="prose text-slate-600 font-medium">
           <p>Since the user needs time to type their PIN on their phone, the final result is sent to your server via a Callback. You must set your **Callback URL** in the UmojaPay Dashboard.</p>
        </div>
        
        <div class="bg-[#020617] border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
           <div class="px-8 py-4 bg-white/[0.02] border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500">Example Payload (JSON)</div>
           <pre class="p-8 text-[13px] text-indigo-300 font-mono"><code>{
  "transactionId": "txn_67890",
  "status": "SUCCESS",
  "provider": "tigopesa",
  "reference": "INV-001",
  "amount": 5000
}</code></pre>
        </div>
      </section>

      <!-- SECTION 11: Error Handling -->
      <section id="section11" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section11' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-extrabold font-poppins text-slate-900">11. Error Handling</h2>
        <div class="overflow-hidden rounded-3xl border border-slate-100 bg-slate-50 shadow-sm">
           <table class="w-full text-left text-xs font-bold">
              <thead class="bg-slate-100 font-black uppercase tracking-widest text-slate-500">
                 <tr>
                    <th class="px-8 py-4">Error Code</th>
                    <th class="px-8 py-4">Solution</th>
                 </tr>
              </thead>
               <tbody class="divide-y divide-slate-100">
                 <tr v-for="e in [
                    {c: 'INVALID_PHONE', s: 'Check format (255XXXXXXXXX)'},
                    {c: 'INVALID_AMOUNT', s: 'Use a positive number > 0'},
                    {c: 'AUTH_FAILED', s: 'Check your Dashboard API Keys'},
                    {c: 'PROVIDER_DISABLED', s: 'Enable provider in Dashboard'},
                 ]" :key="e.c">
                    <td class="px-8 py-5 text-red-600 font-mono">{{ e.c }}</td>
                    <td class="px-8 py-5 text-slate-600">{{ e.s }}</td>
                 </tr>
              </tbody>
           </table>
        </div>
      </section>

      <!-- SECTION 12: Production -->
      <section id="section12" class="space-y-10 transition-all duration-700 rounded-[3.5rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section12' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <div class="p-12 rounded-[3.5rem] bg-gradient-to-br from-indigo-50 to-emerald-50 border border-indigo-100 relative overflow-hidden shadow-xl">
           <div class="absolute top-0 right-0 p-10"><span class="text-4xl">🚀</span></div>
           <h2 class="text-3xl font-black font-poppins text-slate-900 mb-4">12. Switching to Production</h2>
           <p class="text-lg opacity-80 font-medium mb-8 max-w-2xl">
              Ready to collect real money? You do **NOT** rewrite your code. Just update your credentials. It's that simple.
           </p>
           
            <div class="bg-slate-50 rounded-3xl border border-slate-100 overflow-hidden shadow-2xl">
              <div class="px-8 py-4 bg-slate-100 border-b border-slate-100 text-[10px] font-black uppercase text-emerald-600">Live Config</div>
              <pre class="p-8 text-[12px] text-emerald-700 font-mono leading-relaxed"><code>const umoja = new UmojaPay({
  environment: "production",
  providers: {
    mpesa: {
      consumerKey: process.env.VODACOM_KEY,
      consumerSecret: process.env.VODACOM_SECRET,
      shortcode: "123456"
    },
    tigopesa: {
      apiKey: process.env.TIGO_KEY,
      apiSecret: process.env.TIGO_SECRET
    }
  }
});</code></pre>
            </div>
            <p class="mt-8 text-xs font-bold text-emerald-600 italic">Always use .env variables for production secrets!</p>
        </div>
      </section>

      <!-- SECTION 13: TypeScript -->
      <section id="section13" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section13' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-extrabold font-poppins text-slate-900">13. TypeScript Support</h2>
        <p class="text-slate-600 font-medium">UmojaPay is built with TypeScript. Enjoy full autocomplete and fewer bugs.</p>
        <div class="bg-slate-50 border border-slate-100 rounded-3xl overflow-hidden shadow-2xl">
           <pre class="p-8 text-[13px] text-emerald-700 font-mono"><code>import { UmojaPay, PaymentRequest } from "@umojapay/sdk";

const payment: PaymentRequest = {
  provider: "halotel",
  phone: "255768123456",
  amount: 3000,
  reference: "ID-99"
};

const res = await umoja.requestPayment(payment);</code></pre>
        </div>
      </section>

      <!-- SECTION 14: Project Structure -->
      <section id="section14" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section14' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-extrabold font-poppins text-slate-900">14. Project Structure Example</h2>
        <div class="p-10 rounded-3xl bg-slate-50 border border-slate-100 max-w-md shadow-sm">
           <pre class="font-mono text-sm text-slate-500 leading-loose">
my-project/
 ├── node_modules/   <span class="text-emerald-600"># SDK lives here</span>
 ├── .env            <span class="text-emerald-600"># API Secrets</span>
 ├── index.js        <span class="text-emerald-600"># Main Code</span>
 └── package.json    <span class="text-emerald-600"># Config</span>
           </pre>
        </div>
      </section>

      <!-- SECTION 15: Security -->
      <section id="section15" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section15' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-extrabold font-poppins text-slate-900">15. Security Best Practices</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div v-for="s in [
              'Never commit your secrets to GitHub',
              'Always use .env for production keys',
              'Rotate your API keys every few months',
              'Use HTTPS for your callback URL'
            ]" :key="s" class="p-6 rounded-2xl bg-white border border-slate-100 flex items-start space-x-3 shadow-md hover:border-emerald-500/20 transition-colors">
              <span class="text-emerald-600">🔒</span>
              <span class="text-sm font-bold text-slate-600">{{ s }}</span>
            </div>
        </div>
      </section>

      <!-- SECTION 16: FAQ -->
      <section id="section16" class="space-y-10 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section16' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-extrabold font-poppins text-slate-900">16. FAQ (Common Questions)</h2>
        <div class="space-y-4">
            <div v-for="q in [
              {q: 'Do I need to contact Vodacom to test?', a: 'No, the sandbox is standalone and free.'},
              {q: 'Can I use one API key for all providers?', a: 'Yes, that is the power of UmojaPay.'},
              {q: 'Does sandbox move real money?', a: 'Absolutely not. It is for testing only.'},
            ]" :key="q.q" class="p-8 rounded-3xl bg-slate-50 border border-slate-100 shadow-sm">
              <h5 class="font-black text-sm text-emerald-600 uppercase tracking-widest mb-2">{{ q.q }}</h5>
              <p class="text-sm font-medium text-slate-600 leading-relaxed">{{ q.a }}</p>
            </div>
        </div>
      </section>

      <!-- SECTION 17: Learning Path -->
      <section id="section17" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section17' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-extrabold font-poppins text-slate-900">17. Learning Path (For Students)</h2>
        <div class="space-y-6 relative ml-6">
           <div class="absolute top-0 bottom-0 left-[-24px] w-px bg-slate-200"></div>
            <div v-for="s in [
              'Install the SDK locally',
              'Run your first sandbox payment',
              'Build an endpoint to receive callbacks',
              'Switch providers just by changing the key',
              'Move to production when your logic is stable'
            ]" :key="s" class="relative">
              <div class="absolute left-[-30px] top-1.5 w-3 h-3 rounded-full bg-emerald-600 border-4 border-white"></div>
              <p class="text-sm font-bold text-slate-600 pl-4">{{ s }}</p>
            </div>
        </div>
      </section>

      <!-- SECTION 18: Summary -->
      <section id="section18" class="text-center pt-20 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section18' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <div class="inline-block p-1 bg-gradient-to-r from-emerald-600 to-blue-600 rounded-full mb-8 shadow-xl">
           <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center text-3xl shadow-inner">✨</div>
        </div>
        <h2 class="text-4xl font-black font-poppins text-slate-900 mb-6">18. Final Summary</h2>
        <p class="text-xl text-slate-600 font-medium max-w-2xl mx-auto leading-relaxed">
          "UmojaPay enables Tanzanian developers to integrate mobile money payments faster, safer, and with less complexity."
        </p>
        <button @click="scrollTo('section3')" class="mt-4 px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20">Back to Top</button>
      </section>

    </div>
  </div>
</template>

<style scoped>
.font-outfit { font-family: 'Outfit', sans-serif; }
section { scroll-margin-top: 100px; }
.prose p { margin-bottom: 1.5rem; }

@keyframes highlight-pulse {
  0% { transform: scale(1); filter: drop-shadow(0 0 0px transparent); }
  30% { transform: scale(1.02); filter: drop-shadow(0 0 20px rgba(16, 185, 129, 0.2)); }
  100% { transform: scale(1); filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.1)); }
}

.highlight-pulse {
  animation: highlight-pulse 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}
</style>
