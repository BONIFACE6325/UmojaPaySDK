<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import UmojaHero from '../assets/umoja_hero.png';
import ArchitectureViz from '../assets/architecture.png';
import SandboxMockup from '../assets/sandbox_mockup.png';

const router = useRouter();

const navigation = [
  { name: 'Infrastructure', href: '#architecture' },
  { name: 'Developers', href: '#developers' },
  { name: 'Security', href: '#security' },
  { name: 'Pricing', href: '#pricing' },
];

const highlights = [
  { title: 'Zero Fragmentation', desc: 'One API for Vodacom, Tigo, Airtel, and Halotel.' },
  { title: '99.99% Uptime', desc: 'Military-grade infrastructure with multi-region failover.' },
  { title: 'Instant Settlement', desc: 'Automated treasury operations and real-time reconciliation.' },
];

onMounted(() => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fade-up');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
});
</script>

<template>
  <div class="min-h-screen bg-white text-slate-900 font-inter selection:bg-emerald-500 selection:text-white">
    <!-- Navigation -->
    <nav class="fixed top-0 left-0 right-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-xl">
      <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div class="flex items-center space-x-3 group cursor-pointer" @click="router.push('/')">
          <div class="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-all duration-500">
             <span class="text-xl font-black italic text-white font-poppins">U</span>
          </div>
          <span class="text-2xl font-black tracking-tighter font-poppins text-slate-900">UmojaPay</span>
        </div>

        <div class="hidden md:flex items-center space-x-12">
          <a v-for="item in navigation" :key="item.name" :href="item.href" class="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-emerald-500 transition-colors">
            {{ item.name }}
          </a>
        </div>

        <div class="flex items-center space-x-4">
          <router-link to="/login" class="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors">Login</router-link>
          <router-link to="/register" class="px-8 py-3 bg-emerald-500 text-white rounded-full text-xs font-black uppercase tracking-[0.2em] hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/10 hover:-translate-y-0.5">
            Get API Keys
          </router-link>
        </div>
      </div>
    </nav>

    <!-- Hero Section -->
    <header class="relative pt-48 pb-32 px-6 overflow-hidden bg-slate-50/50">
      <!-- Background Radiants -->
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10 pointer-events-none">
        <div class="absolute top-0 right-[-10%] w-[800px] h-[800px] bg-emerald-500/5 blur-[160px] rounded-full"></div>
        <div class="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/5 blur-[140px] rounded-full"></div>
      </div>

      <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
        <div class="space-y-10 reveal opacity-0">
          <div class="inline-flex items-center space-x-3 px-4 py-1.5 bg-emerald-500/5 border border-emerald-500/10 rounded-full text-emerald-600 text-[10px] font-black uppercase tracking-[0.3em]">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>World-Class Payment Infrastructure</span>
          </div>
          
          <h1 class="text-7xl md:text-8xl font-black tracking-tighter leading-[0.9] font-poppins text-slate-900">
            Unified Mobile Money <span class="text-emerald-500">Infrastructure.</span>
          </h1>
          
          <p class="text-xl text-slate-600 max-w-xl leading-relaxed font-medium">
            UmojaPay is the definitive API interface for Tanzanian fintech. Connect to all major mobile networks through a single, secure, and production-ready gateway.
          </p>

          <div class="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-8 pt-6">
            <router-link to="/register" class="w-full sm:w-auto px-12 py-6 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-lg font-black transition-all shadow-2xl shadow-emerald-500/10 text-center">
              Initialize Production Access
            </router-link>
            <router-link to="/docs" class="flex items-center space-x-4 group text-slate-500 hover:text-slate-900 transition-colors">
              <span class="text-lg font-bold">Explore Public Docs</span>
              <svg class="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
            </router-link>
          </div>
        </div>

        <div class="relative reveal opacity-0" style="transition-delay: 200ms">
           <div class="absolute -inset-10 bg-emerald-500/5 blur-[100px] rounded-full"></div>
           <div class="relative bg-white border border-slate-100 p-4 rounded-[3rem] shadow-2xl overflow-hidden aspect-square flex items-center justify-center">
              <img :src="UmojaHero" alt="UmojaPay Infrastructure" class="max-w-[110%] max-h-[110%] object-contain hover:scale-105 transition-transform duration-1000 opacity-95">
           </div>
        </div>
      </div>
    </header>

    <!-- Problem & Solution Section -->
    <section id="architecture" class="py-40 bg-white relative">
      <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-32 items-center">
        <div class="reveal opacity-0">
          <span class="text-emerald-600 text-xs font-black uppercase tracking-[0.4em] mb-6 block">The Context</span>
          <h2 class="text-5xl font-black tracking-tighter font-poppins leading-tight mb-8 text-slate-900">Tanzania’s payment ecosystem is fragmented.</h2>
          <p class="text-lg text-slate-600 leading-relaxed font-medium mb-10">
            Building a product shouldn't mean managing four different carrier billing API versions, fluctuating uptimes, and inconsistent webhook signatures.
          </p>
          <div class="space-y-6">
            <div v-for="item in highlights" :key="item.title" class="flex items-start space-x-4">
              <div class="w-6 h-6 bg-emerald-500/10 rounded-full flex items-center justify-center mt-1">
                <svg class="w-3 h-3 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"></path></svg>
              </div>
              <div class="space-y-1">
                <h4 class="font-bold text-slate-900">{{ item.title }}</h4>
                <p class="text-sm text-slate-500">{{ item.desc }}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="relative reveal opacity-0" style="transition-delay: 300ms">
           <div class="p-12 bg-slate-50 rounded-[3rem] shadow-xl border border-slate-100 overflow-hidden">
             <div class="text-center mb-10">
                <span class="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Architectural Solution</span>
             </div>
             <img :src="ArchitectureViz" alt="Architecture" class="w-full h-auto mix-blend-multiply">
           </div>
        </div>
      </div>
    </section>

    <!-- Developer Experience & Code -->
    <section id="developers" class="py-40 px-6 bg-slate-50/50">
      <div class="max-w-7xl mx-auto">
        <div class="text-center max-w-3xl mx-auto mb-20 reveal opacity-0">
          <span class="text-emerald-600 text-xs font-black uppercase tracking-[0.4em] mb-4 block">Developer First</span>
          <h2 class="text-5xl font-black tracking-tighter font-poppins text-slate-900">Designed for shipping.</h2>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
           <div class="bg-white border border-slate-100 rounded-[3rem] p-12 reveal opacity-0 flex flex-col justify-between shadow-xl shadow-slate-200/50">
              <div class="space-y-8">
                <h3 class="text-3xl font-black font-poppins text-slate-900">Hand-in-hand Sandbox</h3>
                <p class="text-slate-600 font-medium">Test every edge case. Simulate delayed responses, network timeouts, and successful webhooks without spending a single cent in production.</p>
              </div>
              <div class="mt-12 rounded-2xl overflow-hidden border border-slate-100">
                <img :src="SandboxMockup" alt="Sandbox Simulator" class="w-full h-auto opacity-90">
              </div>
           </div>

           <div class="bg-white border border-slate-100 rounded-[3rem] p-12 reveal opacity-0 flex flex-col space-y-8 shadow-xl shadow-slate-200/50" style="transition-delay: 200ms">
              <div class="flex items-center space-x-2 text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
                <span class="px-3 py-1 bg-emerald-500/10 rounded-full text-emerald-600">umoja-node</span>
                <span class="px-3 py-1 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors cursor-pointer">umoja-python</span>
                <span class="px-3 py-1 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors cursor-pointer">umoja-php</span>
              </div>
              <div class="flex-grow bg-[#0F172A] rounded-2xl p-8 font-mono text-sm leading-relaxed overflow-x-auto shadow-2xl">
                <pre class="text-slate-300"><code><span class="text-emerald-400">import</span> UmojaPay <span class="text-emerald-400">from</span> <span class="text-blue-300">'@umojapay/sdk'</span>;
 
<span class="text-slate-500 italic">// Initialize with infrastructure keys</span>
<span class="text-emerald-400">const</span> umoja = <span class="text-emerald-400">new</span> UmojaPay({
  appId: <span class="text-blue-300">'UM_102'</span>,
  apiKey: <span class="text-blue-300">'LIVE_PK_...'</span>
});
 
<span class="text-slate-500 italic">// Single request for any carrier</span>
<span class="text-emerald-400">const</span> res = <span class="text-emerald-400">await</span> umoja.push({
  amount: <span class="text-emerald-300">10000</span>,
  phone: <span class="text-blue-300">'255754XXXXXX'</span>,
  reference: <span class="text-blue-300">'TXN_99'</span>
});</code></pre>
              </div>
              <div class="pt-6 border-t border-slate-100">
                <h4 class="text-xl font-bold mb-2 text-slate-900">Integration in minutes</h4>
                <p class="text-sm text-slate-500">Our lightweight SDKs wrap complex HMAC signatures and provider-specific parameters into a single clean interface.</p>
              </div>
           </div>
        </div>
      </div>
    </section>

    <!-- Security Section -->
    <section id="security" class="py-40 bg-emerald-500 text-white">
       <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          <div class="reveal opacity-0">
             <h2 class="text-6xl font-black font-poppins tracking-tighter mb-8 italic">Infrastructure-grade security.</h2>
             <div class="space-y-10">
               <div class="p-8 border-2 border-white/20 rounded-[2.5rem] bg-white/10 hover:bg-white/20 transition-all cursor-default shadow-lg">
                  <h4 class="text-xl font-black uppercase tracking-tighter mb-2">HMAC Signature Verification</h4>
                  <p class="font-bold opacity-90">Every request is cryptographically signed. No spoofing. No replay attacks.</p>
               </div>
               <div class="p-8 border-2 border-white/20 rounded-[2.5rem] bg-white/10 hover:bg-white/20 transition-all cursor-default shadow-lg">
                  <h4 class="text-xl font-black uppercase tracking-tighter mb-2">Carrier-Level Encryption</h4>
                  <p class="font-bold opacity-90">Direct, encrypted links to carrier billing servers ensuring data integrity.</p>
               </div>
               <div class="p-8 border-2 border-white/20 rounded-[2.5rem] bg-white/10 hover:bg-white/20 transition-all cursor-default shadow-lg">
                  <h4 class="text-xl font-black uppercase tracking-tighter mb-2">Fraud Intelligence</h4>
                  <p class="font-bold opacity-90">Real-time prefix validation and velocity checks to prevent automated exploitation.</p>
               </div>
             </div>
          </div>
          <div class="relative reveal opacity-0 flex justify-center" style="transition-delay: 300ms">
            <div class="w-80 h-80 border-[20px] border-white/20 rounded-full flex items-center justify-center relative bg-emerald-600 shadow-2xl">
               <svg class="w-40 h-40 text-white" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 1.944A11.94 11.94 0 012.144 5c.19 2.457.448 4.735.792 6.841a11.14 11.14 0 005.15 7.56l.914.599.914-.6a11.14 11.14 0 005.15-7.559c.343-2.106.602-4.384.792-6.841A11.94 11.94 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm-1-7a1 1 0 00-1 1v3a1 1 0 002 0V8a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>
               <div class="absolute -top-4 -right-4 w-12 h-12 bg-white rounded-full animate-ping opacity-20"></div>
            </div>
          </div>
       </div>
    </section>

    <!-- Roadmap & Future -->
    <section class="py-40 px-6 bg-white">
       <div class="max-w-4xl mx-auto text-center reveal opacity-0">
          <h2 class="text-5xl font-black font-poppins tracking-tighter mb-20 italic text-slate-900">Vision 2026</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
             <div class="p-10 bg-slate-50 border border-slate-100 rounded-3xl hover:border-emerald-500/20 transition-colors">
                <span class="text-emerald-600 font-black text-xs uppercase tracking-widest mb-2 block">Q1 Target</span>
                <h4 class="text-xl font-black font-poppins mb-4 text-slate-900">Umoja Cards</h4>
                <p class="text-slate-500 text-sm font-medium leading-relaxed">Issuing virtual VISA/Mastercard wallets funded directly from Mobile Money balances.</p>
             </div>
             <div class="p-10 bg-slate-50 border border-slate-100 rounded-3xl hover:border-blue-500/20 transition-colors">
                <span class="text-blue-600 font-black text-xs uppercase tracking-widest mb-2 block">Q2 Target</span>
                <h4 class="text-xl font-black font-poppins mb-4 text-slate-900">Cross-Border Pesa</h4>
                <p class="text-slate-500 text-sm font-medium leading-relaxed">Unified settlements between Vodacom TZ, M-Pesa Kenya, and MTN Uganda.</p>
             </div>
          </div>
       </div>
    </section>

    <!-- Global CTA -->
    <section class="py-40 px-6 bg-slate-50/50 reveal opacity-0">
      <div class="max-w-6xl mx-auto p-24 rounded-[4rem] bg-slate-900 text-white text-center shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] hover:scale-[1.01] transition-transform duration-700 overflow-hidden relative">
         <div class="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 blur-[100px] rounded-full"></div>
         <div class="relative z-10">
           <h2 class="text-6xl md:text-8xl font-black font-poppins tracking-tighter mb-12 italic">Ready for production?</h2>
           <div class="flex flex-col sm:flex-row items-center justify-center space-y-6 sm:space-y-0 sm:space-x-12">
             <router-link to="/register" class="w-full sm:w-auto px-20 py-8 bg-emerald-500 text-white rounded-3xl text-xl font-black hover:bg-white hover:text-slate-900 transition-all shadow-2xl shadow-emerald-500/20">
                Launch Now
             </router-link>
             <router-link to="/login" class="w-full sm:w-auto px-20 py-8 border-4 border-white text-white rounded-3xl text-xl font-black hover:bg-white hover:text-slate-900 transition-all">
                Developer Log in
             </router-link>
           </div>
         </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="py-20 border-t border-slate-100 bg-white text-slate-400 text-[10px] font-black uppercase tracking-[0.5em]">
      <div class="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
        <div class="flex items-center space-x-6 mb-12 md:mb-0">
             <div class="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <span class="text-emerald-600 font-black italic">U</span>
             </div>
             <span class="text-slate-500">UmojaPay Infrastructure &copy; 2026</span>
        </div>
        <div class="flex space-x-16 italic font-bold">
          <a href="#" class="hover:text-emerald-500 transition-colors">Infrastructure</a>
          <a href="#" class="hover:text-emerald-500 transition-colors">Compliance</a>
          <a href="#" class="hover:text-emerald-500 transition-colors">Uptime</a>
          <a href="#" class="hover:text-emerald-500 transition-colors">Trust</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.reveal {
  transition: all 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  transform: translateY(40px);
}

.reveal.animate-fade-up {
  opacity: 1 !important;
  transform: translateY(0);
}
</style>
