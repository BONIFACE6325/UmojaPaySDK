<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useEnvStore } from '../stores/env';
import { useAuthStore } from '../stores/auth';
import TransactionFlowSimulator from './TransactionFlowSimulator.vue';
import ThemeSwitcher from './ThemeSwitcher.vue';

const router = useRouter();
const env = useEnvStore();
const auth = useAuthStore();

const handleLogout = () => {
    auth.logout();
    window.location.href = '/login';
};
const activeSection = ref('intro');
const activeLifecycleTab = ref<'sandbox' | 'production'>('sandbox');
const showLiveWarning = ref(false);

const sections = [
  { id: 'intro', title: 'Welcome', icon: 'ti-home' },
  { id: 'concepts', title: 'Core Concepts', icon: 'ti-bulb' },
  { id: 'install', title: 'Installation', icon: 'ti-download' },
  { id: 'first-payment', title: 'First Payment', icon: 'ti-rocket' },
  { id: 'webhooks', title: 'Webhooks & Security', icon: 'ti-shield-check' },
  { id: 'simulator', title: 'Visual Sandbox', icon: 'ti-broadcast' },
  { id: 'errors', title: 'Error Handling', icon: 'ti-bug' },
  { id: 'golive', title: 'Going Live', icon: 'ti-flag' },
];

const scrollTo = (id: string) => {
  activeSection.value = id;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const handleEnvToggle = (target: 'sandbox' | 'live') => {
    if (target === 'live' && !env.isLive) {
        showLiveWarning.value = true;
    } else {
        env.setEnv(target);
        router.push('/lab');
    }
};

const confirmLive = () => {
    env.setEnv('live');
    showLiveWarning.value = false;
    router.push('/lab');
};

let observer: IntersectionObserver | null = null;
onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) activeSection.value = entry.target.id;
    });
  }, { threshold: 0.2, rootMargin: '-80px 0px -20% 0px' });
  sections.forEach((s) => {
    const el = document.getElementById(s.id);
    if (el) observer?.observe(el);
  });
});
onUnmounted(() => observer?.disconnect());
</script>

<template>
  <div class="docs-layout flex min-h-screen bg-[#f8f9fb] dark:bg-[#0a0a0c] transition-colors duration-500 text-left">
    
    <!-- SIDEBAR -->
    <aside class="sidebar w-[280px] bg-white dark:bg-[#111111] border-r border-slate-200 dark:border-white/5 fixed h-screen z-30 flex flex-col">
      <div class="p-8 border-b border-slate-100 dark:border-white/5">
        <h1 class="text-xl font-black text-slate-900 dark:text-white tracking-tighter">UmojaPay <span class="text-emerald-500">Docs</span></h1>
        <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Documentation v2.0</p>
      </div>

      <nav class="flex-1 overflow-y-auto p-6 space-y-1 scrollbar-hide text-left">
        <button v-for="s in sections" :key="s.id" @click="scrollTo(s.id)" 
          class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all group"
          :class="activeSection === s.id ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5'"
        >
          <i :class="['ti', s.icon, 'text-xl opacity-70']"></i>
          <span>{{ s.title }}</span>
        </button>
        <div class="pt-8 border-t border-slate-100 dark:border-white/5 space-y-2">
          <!-- Back to Dashboard -->
          <router-link to="/dashboard" class="group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
            <i class="ti ti-layout-dashboard text-xl opacity-70 group-hover:text-emerald-500"></i>
            <span>Dashboard</span>
          </router-link>
          
          <router-link to="/lab" class="flex items-center justify-between p-4 rounded-2xl bg-slate-900 text-white shadow-xl hover:scale-[1.02] transition-all">
            <div class="flex flex-col">
              <span class="text-[9px] font-black uppercase tracking-widest opacity-60">Try Sandbox</span>
              <span class="text-xs font-bold">Testing Lab</span>
            </div>
            <i class="ti ti-arrow-right text-lg"></i>
          </router-link>

          <!-- Logout Button -->
          <button @click="handleLogout" class="w-full flex items-center justify-center space-x-2 text-[10px] font-black text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 py-3 rounded-xl transition-colors uppercase tracking-widest mt-2">
            <i class="ti ti-logout text-sm"></i>
            <span>Logout</span>
          </button>
        </div>
      </nav>
    </aside>

    <!-- MAIN CONTENT -->
    <main class="flex-1 ml-[280px]">
      <header class="h-20 bg-white/80 dark:bg-[#0a0a0c]/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 px-12 flex items-center justify-between sticky top-0 z-20">
        <div class="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
          <i class="ti ti-book text-emerald-500"></i>
          <span>{{ sections.find(s => s.id === activeSection)?.title }}</span>
        </div>
        <div class="flex items-center gap-6">
            <ThemeSwitcher />
            <div class="h-6 w-[1px] bg-slate-200 dark:bg-white/10"></div>
            <div class="flex gap-3">
                <button @click="handleEnvToggle('sandbox')" :class="env.isSandbox ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-white/5 text-slate-500'" class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Sandbox</button>
                <button @click="handleEnvToggle('live')" :class="env.isLive ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-white/5 text-slate-500'" class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Live</button>
            </div>
            <div class="h-6 w-[1px] bg-slate-200 dark:bg-white/10"></div>
            <button @click="handleLogout" class="p-2.5 text-slate-400 hover:text-rose-500 transition-all" title="Logout">
               <i class="ti ti-logout text-lg"></i>
            </button>
        </div>
      </header>

      <div class="max-w-5xl mx-auto p-12 space-y-24">
        
        <!-- WELCOME -->
        <section id="intro" class="animate-docker-up space-y-6">
          <h1 class="text-5xl font-black text-slate-900 dark:text-white tracking-tight">Introduction</h1>
          <p class="text-xl text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Welcome to UmojaPay. A powerful platform designed to simplify online payments in Tanzania by integrating all major mobile money networks (M-Pesa, TigoPesa, Airtel Money, Halotel) through a single, unified API.
          </p>
          <div class="grid md:grid-cols-2 gap-6 pt-6 text-left">
            <div class="p-8 rounded-3xl bg-emerald-500 text-white shadow-xl shadow-emerald-500/20">
              <h3 class="text-lg font-black mb-2 uppercase tracking-tighter">Unified API</h3>
              <p class="text-sm font-medium opacity-90">Don't write separate code for every network. Use one API for all mobile money providers in Tanzania.</p>
            </div>
            <div class="p-8 rounded-3xl bg-white dark:bg-[#111111] border border-slate-200 dark:border-white/5 shadow-sm">
              <h3 class="text-lg font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tighter">Instant Settlement</h3>
              <p class="text-sm text-slate-500 font-medium">Receive real-time transaction updates via our highly secure Webhook infrastructure.</p>
            </div>
          </div>
        </section>

        <!-- CORE CONCEPTS -->
        <section id="concepts" class="space-y-8">
          <h2 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Core Concepts</h2>
          <div class="space-y-6">
            <p class="text-lg text-slate-500 dark:text-slate-400 leading-relaxed">Before you start writing code, it's essential to understand the two main UmojaPay environments:</p>
            <div class="grid md:grid-cols-2 gap-8">
              <div class="space-y-4">
                <h4 class="text-sm font-black text-emerald-500 uppercase tracking-widest">1. Sandbox (Testing)</h4>
                <p class="text-sm text-slate-500 leading-relaxed">This is your testing ground. Here you can send requests without using real money. Every developer starts here.</p>
              </div>
              <div class="space-y-4">
                <h4 class="text-sm font-black text-blue-500 uppercase tracking-widest">2. Production (Live)</h4>
                <p class="text-sm text-slate-500 leading-relaxed">This is where business happens. Use real money and your customers can pay for your products and services.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- INSTALLATION -->
        <section id="install" class="space-y-8">
          <div class="space-y-2">
            <h2 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Installation</h2>
            <p class="text-slate-500 dark:text-slate-400 font-medium underline decoration-emerald-500/30 underline-offset-8 decoration-4">Install our SDK into your project to get started quickly.</p>
          </div>

          <div class="space-y-4">
            <h4 class="text-xs font-black text-slate-400 uppercase tracking-widest">Node.js / NPM</h4>
            <div class="docker-code text-left">
              <pre><code><span class="text-emerald-400">npm install</span> <span class="text-white">@umojapay/sdk</span></code></pre>
            </div>
          </div>

          <div class="space-y-4">
            <h4 class="text-xs font-black text-slate-400 uppercase tracking-widest">PHP / Composer</h4>
            <div class="docker-code text-left">
              <pre><code><span class="text-emerald-400">composer require</span> <span class="text-white">umojapay/umojapay-php</span></code></pre>
            </div>
          </div>
        </section>

        <!-- FIRST PAYMENT -->
        <section id="first-payment" class="space-y-12">
          <div class="space-y-4">
            <h2 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Your First Payment (USSD Push)</h2>
            <p class="text-lg text-slate-500 dark:text-slate-400 leading-relaxed">
              The most popular flow is the **USSD Push**. Here the customer receives a popup on their phone asking them to enter their secret PIN to complete the payment.
            </p>
          </div>

          <div class="bg-[#0f172a] rounded-[2rem] p-10 border border-white/5 shadow-2xl relative overflow-hidden text-left">
             <div class="flex items-center gap-4 mb-8 text-left">
                <div class="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-500"><i class="ti ti-code"></i></div>
                <h4 class="text-sm font-black text-white uppercase tracking-widest">Example Code (Javascript)</h4>
             </div>
             <pre class="font-mono text-sm leading-relaxed overflow-x-auto text-blue-100 text-left"><code><span class="text-slate-500">// 1. Initialize the client</span>
<span class="text-emerald-400">const</span> UmojaPay = <span class="text-yellow-400">require</span>(<span class="text-emerald-400">'@umojapay/sdk'</span>);
<span class="text-emerald-400">const</span> client = <span class="text-emerald-400">new</span> <span class="text-white">UmojaPay({</span>
  appId: <span class="text-emerald-400">'YOUR_APP_ID'</span>,
  appSecret: <span class="text-emerald-400">'YOUR_APP_SECRET'</span>,
  environment: <span class="text-emerald-400">'sandbox'</span> <span class="text-slate-500">// Change to 'live' for production</span>
<span class="text-white">});</span>

<span class="text-slate-500">// 2. Trigger USSD Push</span>
<span class="text-emerald-400">const</span> response = <span class="text-emerald-400">await</span> <span class="text-white">client.</span><span class="text-yellow-400">initiatePayment</span><span class="text-white">({</span>
  amount: <span class="text-white">5000</span>, <span class="text-slate-500">// TZS</span>
  phone: <span class="text-emerald-400">'255700000000'</span>,
  orderRef: <span class="text-emerald-400">'INV-001'</span>
<span class="text-white">});</span>

<span class="text-emerald-400">console.log</span><span class="text-white">(response.status); </span><span class="text-slate-500">// Returns 'PENDING'</span></code></pre>
          </div>

          <div class="p-8 rounded-3xl bg-slate-50 dark:bg-white/5 border border-black/5 dark:border-white/5 text-left">
            <h4 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Expectation:</h4>
            <p class="text-sm text-slate-500 leading-relaxed font-medium">
              UmojaPay will return a `PENDING` response. This means the request has been dispatched to the customer. Do not wait here! Use **Webhooks** to get the final status of the transaction.
            </p>
          </div>
        </section>

        <!-- WEBHOOKS -->
        <section id="webhooks" class="space-y-12">
          <div class="grid md:grid-cols-2 gap-12 text-left">
            <div class="space-y-6">
              <h2 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Webhooks & Security</h2>
              <p class="text-lg text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Instead of asking "Is it paid?" every second, a Webhook allows UmojaPay to notify you as soon as the payment is completed. It is like an SMS Alert for your system.
              </p>
              <ul class="space-y-4">
                <li v-for="step in ['Set Public Endpoint', 'Verify HMAC Signature', 'Return HTTP 200 OK']" :key="step" class="flex items-center gap-3">
                  <i class="ti ti-circle-check-filled text-emerald-500 text-xl"></i>
                  <span class="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">{{ step }}</span>
                </li>
              </ul>
            </div>
            <div class="docker-code self-center text-left">
              <span class="text-[10px] font-mono opacity-30 block mb-4 tracking-widest uppercase">// webhook_receiver.js</span>
              <pre><code><span class="text-emerald-400">app.post</span><span class="text-white">('/webhook', (req, res) => {</span>
  <span class="text-emerald-400">const</span> { reference, status } = <span class="text-white">req.body;</span>
  
  <span class="text-emerald-400">if</span><span class="text-white"> (status === </span><span class="text-emerald-400">'SUCCESS'</span><span class="text-white">) {</span>
    <span class="text-slate-500">// Update order status in DB</span>
    <span class="text-yellow-400">confirmOrder</span><span class="text-white">(reference);</span>
  <span class="text-white">}</span>

  <span class="text-white">res.status(</span><span class="text-emerald-400">200</span><span class="text-white">).send(</span><span class="text-emerald-400">'OK'</span><span class="text-white">);</span>
<span class="text-white">});</span></code></pre>
            </div>
          </div>
        </section>

        <!-- VISUAL SIMULATOR -->
        <section id="simulator" class="space-y-8">
           <div class="space-y-2">
              <h2 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Visual Sandbox</h2>
              <p class="text-lg text-slate-500 dark:text-slate-400 font-medium">Use our simulator to trace data journey from handset to your backend servers.</p>
           </div>
           <TransactionFlowSimulator :mode="activeLifecycleTab" />
        </section>

        <!-- ERROR HANDLING -->
        <section id="errors" class="space-y-12">
          <h2 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Error Handling</h2>
          <div class="bg-white dark:bg-[#111111] border border-slate-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 dark:bg-white/5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                <tr>
                  <th class="px-8 py-6">Code</th>
                  <th class="px-8 py-6">Meaning</th>
                  <th class="px-8 py-6">Developer Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-white/5 text-[11px] font-bold">
                <tr v-for="err in [
                  { c: '401', m: 'Invalid App Secret', a: 'Check your API Keys in Dashboard' },
                  { c: '402', m: 'Insufficient Balance', a: 'Ask customer to top up mobile money' },
                  { c: '408', m: 'Request Timeout', a: 'Prompt customer to re-enter PIN faster' },
                  { c: '500', m: 'MNO Network Down', a: 'Retry after 5-10 minutes' }
                ]" :key="err.c" class="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                  <td class="px-8 py-6 text-rose-500 font-black">{{ err.c }}</td>
                  <td class="px-8 py-6 text-slate-700 dark:text-slate-300">{{ err.m }}</td>
                  <td class="px-8 py-6 text-slate-500 dark:text-slate-400">{{ err.a }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- GOING LIVE -->
        <section id="golive" class="p-16 rounded-[3.5rem] bg-slate-900 text-white text-center relative overflow-hidden shadow-2xl">
           <div class="relative z-10 space-y-8">
              <div class="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30">
                <i class="ti ti-rocket text-3xl"></i>
              </div>
              <h2 class="text-4xl font-black tracking-tighter">Ready to collect payments?</h2>
              <p class="text-slate-400 text-lg font-medium max-w-xl mx-auto">Switch the `environment` parameter to `live` and start processing real transactions today.</p>
              <div class="flex justify-center gap-4 pt-4">
                <router-link to="/register" class="px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-600/30 hover:scale-105 active:scale-95">Get Started</router-link>
                <button class="px-10 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all">Contact Support</button>
              </div>
           </div>
           <div class="absolute -top-32 -right-32 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px]"></div>
           <div class="absolute -bottom-32 -left-32 w-80 h-80 bg-blue-500/10 rounded-full blur-[100px]"></div>
        </section>

      </div>
    </main>

    <!-- WARNING MODAL -->
    <div v-if="showLiveWarning" class="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
       <div class="bg-white dark:bg-[#1a1a1e] max-w-lg w-full rounded-[3.5rem] p-12 shadow-2xl border border-white/10 text-center relative overflow-hidden">
          <div class="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-500 to-blue-500"></div>
          <div class="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center mx-auto text-emerald-500 mb-8">
             <i class="ti ti-shield-check text-4xl"></i>
          </div>
          <h3 class="text-2xl font-black text-slate-900 dark:text-white mb-4 tracking-tight uppercase">Live Mode Access</h3>
          <p class="text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8">UmojaPay Production Environment requires a verified account. We will redirect you to the Testing Lab for final verification.</p>
          <div class="grid grid-cols-2 gap-4">
             <button @click="showLiveWarning = false" class="px-8 py-4 bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all">Go Back</button>
             <button @click="confirmLive" class="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all">Understood</button>
          </div>
       </div>
    </div>

  </div>
</template>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
pre { margin: 0; }
section { text-align: left; }
</style>
