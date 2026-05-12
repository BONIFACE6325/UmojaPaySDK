<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import TransactionFlowSimulator from './TransactionFlowSimulator.vue';

const route = useRoute();

const props = defineProps<{
  showSidebar?: boolean;
}>();

const copiedId = ref<string | null>(null);
const activeSection = ref('section3');
const activeLang = ref('javascript');
const activeLifecycleTab = ref<'sandbox' | 'production'>('sandbox');

const isBottomSheetOpen = ref(false);
const isMobile = ref(false);

const sections = [
  { id: 'section3', title: '1. Introduction' },
  { id: 'section6', title: '2. Install SDK' },
  { id: 'section7', title: '3. First Payment' },
  { id: 'section9', title: '4. Lifecycle' },
  { id: 'section10', title: '5. Callbacks' },
  { id: 'section12', title: '6. Going Live' },
  { id: 'section15', title: '7. Support' },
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
let observer: IntersectionObserver | null = null;

const toggleBottomSheet = () => {
  isBottomSheetOpen.value = !isBottomSheetOpen.value;
};

const scrollTo = (id: string) => {
  activeSection.value = id;
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    if (isMobile.value) {
      isBottomSheetOpen.value = false;
    }
    
    setTimeout(() => {
      highlightedSection.value = id;
      setTimeout(() => {
        if (highlightedSection.value === id) highlightedSection.value = null;
      }, 2500);
    }, 800);
  }
};

const checkMobile = () => {
  isMobile.value = window.innerWidth < 1024;
};

const handleClickOutside = (event: MouseEvent) => {
  const bottomSheet = document.getElementById('mobile-bottom-sheet');
  const menuButton = document.getElementById('mobile-menu-button');
  
  if (isBottomSheetOpen.value && bottomSheet && menuButton) {
    if (!bottomSheet.contains(event.target as Node) && !menuButton.contains(event.target as Node)) {
      isBottomSheetOpen.value = false;
    }
  }
};

onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        activeSection.value = entry.target.id;
      }
    });
  }, { threshold: 0.2 });

  sections.forEach((s) => {
    const el = document.getElementById(s.id);
    if (el && observer) observer.observe(el);
  });

  if (route.hash) {
    setTimeout(() => {
      scrollTo(route.hash.replace('#', ''));
    }, 500);
  }
  
  checkMobile();
  window.addEventListener('resize', checkMobile);
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  if (observer) {
    observer.disconnect();
  }
  window.removeEventListener('resize', checkMobile);
  document.removeEventListener('click', handleClickOutside);
});

watch(() => route.hash, (newHash) => {
  if (newHash) {
    scrollTo(newHash.replace('#', ''));
  }
});

defineExpose({ scrollTo });
</script>

<template>
  <div class="flex flex-col lg:flex-row gap-12">
    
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

    <div class="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-2xl">
      <div class="flex items-center justify-around px-2 py-2">
        <button @click="scrollTo('section3')" class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100" :class="activeSection === 'section3' ? 'text-emerald-600' : 'text-slate-500'">
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
          <span class="text-xs font-medium">Intro</span>
        </button>

        <button @click="scrollTo('section6')" class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100" :class="activeSection === 'section6' ? 'text-emerald-600' : 'text-slate-500'">
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          <span class="text-xs font-medium">Install</span>
        </button>

        <button @click="scrollTo('section7')" class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100" :class="activeSection === 'section7' ? 'text-emerald-600' : 'text-slate-500'">
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          <span class="text-xs font-medium">Start</span>
        </button>

        <button @click="scrollTo('section9')" class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100" :class="activeSection === 'section9' ? 'text-emerald-600' : 'text-slate-500'">
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          <span class="text-xs font-medium">Flow</span>
        </button>

        <button id="mobile-menu-button" @click="toggleBottomSheet" class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100" :class="isBottomSheetOpen ? 'text-emerald-600 bg-emerald-50' : 'text-slate-500'">
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
          <span class="text-xs font-medium">More</span>
        </button>
      </div>
    </div>

    <div v-show="isBottomSheetOpen" class="lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"></div>

    <div id="mobile-bottom-sheet" class="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 max-h-[60vh] overflow-hidden" :class="isBottomSheetOpen ? 'translate-y-0' : 'translate-y-full'" style="margin-bottom: 0;">
      <div class="flex justify-center pt-3 pb-2">
        <div class="w-12 h-1.5 bg-slate-300 rounded-full"></div>
      </div>

      <div class="px-6 py-3 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-900">All Sections</h3>
          <p class="text-xs text-slate-500 mt-0.5">Navigate to any section</p>
        </div>
        <button @click="isBottomSheetOpen = false" class="p-2 hover:bg-slate-100 rounded-lg transition-colors">
          <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <nav class="overflow-y-auto scrollbar-custom px-4 py-3 space-y-1 pb-20" style="max-height: calc(60vh - 100px);">
        <button
          v-for="s in sections"
          :key="s.id"
          @click="scrollTo(s.id)"
          class="w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-between"
          :class="activeSection === s.id ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-700 hover:bg-slate-100 active:bg-slate-200'"
        >
          <span>{{ s.title }}</span>
          <svg v-if="activeSection === s.id" class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>
          <svg v-else class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
        </button>
      </nav>
    </div>

    <div class="flex-1 space-y-32 pb-40">
      
      <section id="section3" class="space-y-12 py-12 border-b border-slate-100 mb-12">
        <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
          <span>Official Documentation</span>
          <span class="w-1 h-1 rounded-full bg-emerald-500"></span>
          <span>v1.2.4</span>
        </div>
        <h1 class="text-6xl font-black font-poppins text-slate-900 tracking-tight leading-none">
          Integrate Payments <br/>
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">In Minutes.</span>
        </h1>
        <p class="text-xl font-medium text-slate-600 max-w-3xl leading-relaxed">
          UmojaPay provides a unified, production-ready SDK for all mobile money networks in Tanzania. One integration gives you access to M-Pesa, TigoPesa, Airtel, and Halopesa.
        </p>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl">
          <a v-for="lang in [
            { name: 'Node.js', icon: '📦', color: 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100', link: '#' },
            { name: 'PHP', icon: '🐘', color: 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100', link: '#' },
            { name: 'Python', icon: '🐍', color: 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100', link: '#' },
            { name: 'Java', icon: '☕', color: 'bg-orange-50 text-orange-600 border-orange-100 hover:bg-orange-100', link: '#' }
          ]" :key="lang.name" :href="lang.link" class="p-4 rounded-2xl border flex flex-col items-center justify-center space-y-2 transition-all hover:scale-105 group" :class="lang.color">
            <span class="text-2xl group-hover:scale-110 transition-transform">{{ lang.icon }}</span>
            <div class="flex flex-col items-center">
              <span class="text-[10px] font-black uppercase tracking-widest">{{ lang.name }}</span>
              <span class="text-[8px] font-bold text-slate-400 mt-1 uppercase group-hover:text-current transition-colors">Download ZIP</span>
            </div>
          </a>
        </div>
        
        <div class="flex items-center space-x-4">
           <button @click="scrollTo('section6')" class="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-2xl shadow-slate-900/20 hover:scale-105 transition-all">Start Integration</button>
           <a href="https://github.com/BONIFACE6325/UmojaPaySDK" target="_blank" class="px-8 py-4 bg-white border border-slate-200 text-slate-900 rounded-2xl font-black text-sm hover:bg-slate-50 transition-all flex items-center space-x-2">
             <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd" /></svg>
             <span>Github Repo</span>
           </a>
        </div>
      </section>

      <section id="section6" class="space-y-12">
        <div class="space-y-4">
          <h2 class="text-3xl font-black font-poppins text-slate-900">1. Download & Install</h2>
          <p class="text-lg font-medium text-slate-500">Pick your preferred method to bring UmojaPay into your workflow.</p>
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <!-- Option 1: Package Manager -->
           <div class="group p-8 rounded-[2.5rem] bg-white border border-slate-200 hover:border-emerald-500/30 transition-all shadow-sm hover:shadow-xl relative overflow-hidden">
              <div class="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-xl mb-6">📦</div>
              <h4 class="text-xl font-black text-slate-900 mb-2">Package Manager</h4>
              <p class="text-xs text-slate-500 font-medium mb-6 leading-relaxed">The standard way for modern apps. Automatically handles updates.</p>
              
              <div class="space-y-3">
                 <div class="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <code class="text-emerald-600 font-mono font-bold text-[10px]">npm install @umojapay/sdk</code>
                    <button @click="copyToClipboard('npm install @umojapay/sdk', 'inst1')" class="text-[10px] font-black uppercase text-slate-400 hover:text-emerald-600">Copy</button>
                 </div>
                 <div class="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <code class="text-indigo-600 font-mono font-bold text-[10px]">composer require umojapay/sdk</code>
                    <button @click="copyToClipboard('composer require umojapay/sdk', 'inst2')" class="text-[10px] font-black uppercase text-slate-400 hover:text-indigo-600">Copy</button>
                 </div>
              </div>
           </div>

           <!-- Option 2: Github Clone -->
           <div class="group p-8 rounded-[2.5rem] bg-white border border-slate-200 hover:border-blue-500/30 transition-all shadow-sm hover:shadow-xl relative overflow-hidden">
              <div class="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-xl mb-6">🐙</div>
              <h4 class="text-xl font-black text-slate-900 mb-2">Git Clone</h4>
              <p class="text-xs text-slate-500 font-medium mb-6 leading-relaxed">For developers who want to see the source or contribute.</p>
              
              <div class="space-y-3">
                 <div class="flex items-center justify-between bg-slate-900 p-4 rounded-2xl border border-slate-800">
                    <code class="text-blue-300 font-mono font-bold text-[10px]">git clone https://github.com/BONIFACE6325/UmojaPaySDK.git</code>
                    <button @click="copyToClipboard('git clone https://github.com/BONIFACE6325/UmojaPaySDK.git', 'inst3')" class="text-[10px] font-black uppercase text-slate-500 hover:text-white">Copy</button>
                 </div>
              </div>
           </div>

           <!-- Option 3: Direct Download -->
           <div class="group p-8 rounded-[2.5rem] bg-slate-900 text-white transition-all shadow-2xl relative overflow-hidden">
              <div class="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-xl mb-6">🗂️</div>
              <h4 class="text-xl font-black text-white mb-2">Direct ZIPs</h4>
              <p class="text-xs text-slate-400 font-medium mb-6 leading-relaxed">No git or npm? Download the specific SDK folder for your language.</p>
              
              <div class="space-y-2">
                <a href="#" class="flex items-center justify-between w-full px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group/dl">
                  <div class="flex items-center space-x-3">
                    <span class="text-lg">📦</span>
                    <span class="text-[10px] font-bold uppercase tracking-widest text-emerald-400">sdk-js.zip</span>
                  </div>
                  <svg class="w-4 h-4 text-slate-500 group-hover/dl:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                </a>
                <a href="#" class="flex items-center justify-between w-full px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group/dl">
                  <div class="flex items-center space-x-3">
                    <span class="text-lg">🐘</span>
                    <span class="text-[10px] font-bold uppercase tracking-widest text-indigo-400">sdk-php.zip</span>
                  </div>
                  <svg class="w-4 h-4 text-slate-500 group-hover/dl:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                </a>
                <a href="#" class="flex items-center justify-between w-full px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group/dl">
                  <div class="flex items-center space-x-3">
                    <span class="text-lg">🐍</span>
                    <span class="text-[10px] font-bold uppercase tracking-widest text-blue-400">sdk-py.zip</span>
                  </div>
                  <svg class="w-4 h-4 text-slate-500 group-hover/dl:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                </a>
                <a href="#" class="flex items-center justify-between w-full px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group/dl">
                  <div class="flex items-center space-x-3">
                    <span class="text-lg">☕</span>
                    <span class="text-[10px] font-bold uppercase tracking-widest text-orange-400">sdk-java.zip</span>
                  </div>
                  <svg class="w-4 h-4 text-slate-500 group-hover/dl:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                </a>
              </div>
           </div>
        </div>
      </section>

      <section id="section7" class="space-y-12">
        <div class="space-y-4">
           <h2 class="text-3xl font-black font-poppins text-slate-900">2. Your First Payment</h2>
           <p class="text-lg font-medium text-slate-500">How to initiate a USSD Push request from your server.</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
           <div class="space-y-8">
              <div class="p-6 rounded-[2rem] bg-slate-50 border border-slate-100">
                 <h4 class="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Configuration</h4>
                  <div class="flex items-center space-x-2 mb-6 p-1 bg-white rounded-xl border border-slate-100 w-fit overflow-x-auto no-scrollbar">
                    <button @click="activeLang = 'javascript'" :class="activeLang === 'javascript' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400'" class="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all shrink-0">Node.js</button>
                    <button @click="activeLang = 'php'" :class="activeLang === 'php' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'" class="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all shrink-0">PHP</button>
                    <button @click="activeLang = 'python'" :class="activeLang === 'python' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'" class="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all shrink-0">Python</button>
                    <button @click="activeLang = 'java'" :class="activeLang === 'java' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400'" class="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all shrink-0">Java</button>
                  </div>

                 <div v-if="activeLang === 'javascript'" class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl">
                    <pre class="p-6 text-[12px] text-emerald-400 font-mono overflow-x-auto"><code>const { UmojaPay } = require('@umojapay/sdk');
const umoja = new UmojaPay({
  apiKey: 'YOUR_KEY',
  apiSecret: 'YOUR_SECRET',
  environment: 'sandbox'
});</code></pre>
                 </div>
                  <div v-if="activeLang === 'php'" class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl">
                    <pre class="p-6 text-[12px] text-indigo-400 font-mono overflow-x-auto"><code>use UmojaPay\UmojaPay;
$umoja = new UmojaPay([
    'apiKey' => 'YOUR_KEY',
    'apiSecret' => 'YOUR_SECRET',
    'environment' => 'sandbox'
]);</code></pre>
                  </div>
                  <div v-if="activeLang === 'python'" class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl">
                    <pre class="p-6 text-[12px] text-blue-400 font-mono overflow-x-auto"><code>from umojapay import UmojaPay
umoja = UmojaPay(
    api_key='YOUR_KEY',
    api_secret='YOUR_SECRET',
    environment='sandbox'
)</code></pre>
                  </div>
                  <div v-if="activeLang === 'java'" class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl">
                    <pre class="p-6 text-[12px] text-orange-400 font-mono overflow-x-auto"><code>import com.umojapay.UmojaPay;
UmojaPay umoja = new UmojaPay(
    "YOUR_KEY",
    "YOUR_SECRET",
    "sandbox"
);</code></pre>
                  </div>
              </div>

              <div class="p-6 rounded-[2rem] bg-white border border-slate-200">
                 <h4 class="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Executing Payment</h4>
                 <div class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl mb-4">
                    <pre v-if="activeLang === 'javascript'" class="p-6 text-[12px] text-blue-300 font-mono"><code>await umoja.requestPayment({
  phone: "255754123456", 
  amount: 5000,
  reference: "INV-001"
});</code></pre>
                    <pre v-if="activeLang === 'php'" class="p-6 text-[12px] text-blue-300 font-mono"><code>$umoja->requestPayment([
    'phone' => '255754123456',
    'amount' => 5000,
    'reference' => 'INV-001'
]);</code></pre>
                    <pre v-if="activeLang === 'python'" class="p-6 text-[12px] text-blue-300 font-mono"><code>umoja.request_payment(
    phone="255754123456",
    amount=5000,
    reference="INV-001"
)</code></pre>
                    <pre v-if="activeLang === 'java'" class="p-6 text-[12px] text-blue-300 font-mono"><code>umoja.requestPayment(
    "255754123456",
    5000,
    "INV-001"
);</code></pre>
                 </div>
              </div>
           </div>

           <div class="sticky top-24">
              <!-- Realistic Samsung Mockup -->
              <div class="relative w-[300px] mx-auto group">
                 <!-- External Buttons -->
                 <div class="absolute -right-[2px] top-24 w-[3px] h-12 bg-slate-400 rounded-l-sm border-r border-slate-500"></div>
                 <div class="absolute -right-[2px] top-40 w-[3px] h-20 bg-slate-400 rounded-l-sm border-r border-slate-500"></div>

                 <!-- Main Frame -->
                 <div class="relative w-full aspect-[9/19] bg-slate-950 rounded-[3.5rem] p-[10px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border-[1px] border-slate-800 ring-1 ring-white/10 overflow-hidden">
                    <!-- Screen reflection/glare -->
                    <div class="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 pointer-events-none z-20"></div>
                    
                    <!-- Punch-hole Camera -->
                    <div class="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 rounded-full border border-white/5 z-30 shadow-inner flex items-center justify-center">
                        <div class="w-1.5 h-1.5 bg-blue-500/20 rounded-full blur-[1px]"></div>
                    </div>

                    <!-- Internal Screen -->
                    <div class="relative w-full h-full bg-slate-900 rounded-[2.8rem] overflow-hidden flex flex-col pt-16">
                       <!-- Samsung Style USSD Prompt -->
                       <div class="mx-4 p-6 bg-white rounded-3xl shadow-2xl space-y-5 animate-fade-up border border-slate-100 relative z-10">
                          <div class="flex items-center space-x-3 mb-2">
                             <div class="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-black text-[10px]">UP</div>
                             <span class="text-[11px] font-black text-slate-400 uppercase tracking-widest">UmojaPay Gateway</span>
                          </div>
                          
                          <p class="text-[13px] text-slate-800 font-bold leading-relaxed">
                             Push to <span class="text-emerald-600">M-Pesa</span><br/>
                             Amount: <strong class="text-lg">5,000 TZS</strong><br/>
                             <span class="text-[11px] text-slate-500 font-medium">Enter your PIN to authorize:</span>
                          </p>

                          <div class="flex flex-col space-y-2 pt-2">
                             <button class="w-full py-3 text-[11px] font-black uppercase bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-500/30 hover:scale-[1.02] active:scale-95 transition-all">Pay Now</button>
                             <button class="w-full py-3 text-[11px] font-black uppercase text-slate-400 hover:text-slate-600 transition-all">Decline</button>
                          </div>
                       </div>

                       <!-- Mock navigation bar at bottom -->
                       <div class="mt-auto mb-4 flex justify-center space-x-8 pb-2 opacity-30">
                          <div class="w-1.5 h-4 bg-white/50 rounded-full"></div>
                          <div class="w-4 h-4 border-2 border-white/50 rounded-lg"></div>
                          <div class="w-4 h-4 border-2 border-white/50 rounded-full"></div>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </section>

      <section id="section9" class="space-y-12">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
           <div class="space-y-4">
              <h2 class="text-3xl font-black font-poppins text-slate-900">3. Transaction Lifecycle</h2>
              <p class="text-lg font-medium text-slate-500 max-w-xl">
                Observe the data journey. You can switch between **Real Money** (Production) and **Sandbox** (Testing).
              </p>
           </div>
           
           <div class="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <button 
                @click="activeLifecycleTab = 'sandbox'"
                class="px-6 py-2 rounded-xl text-xs font-black uppercase transition-all"
                :class="activeLifecycleTab === 'sandbox' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'"
              >
                Sandbox
              </button>
              <button 
                @click="activeLifecycleTab = 'production'"
                class="px-6 py-2 rounded-xl text-xs font-black uppercase transition-all"
                :class="activeLifecycleTab === 'production' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'"
              >
                Real Money
              </button>
           </div>
        </div>
        
        <TransactionFlowSimulator :mode="activeLifecycleTab" />
      </section>

      <section id="section10" class="space-y-12">
        <div class="space-y-4">
           <h2 class="text-3xl font-black font-poppins text-slate-900">4. Handling Callbacks</h2>
           <p class="text-lg font-medium text-slate-500">Receive real-time status updates via Webhooks.</p>
        </div>
        <div class="p-8 rounded-[2.5rem] bg-indigo-600 text-white shadow-2xl relative overflow-hidden">
           <div class="relative z-10 space-y-6">
              <p class="text-lg font-bold leading-relaxed">UmojaPay calls your server as soon as the customer enters their PIN.</p>
              <div class="bg-black/20 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                 <pre class="text-xs text-indigo-100 font-mono"><code>{
  "status": "SUCCESS",
  "reference": "INV-001",
  "amount": 5000
}</code></pre>
              </div>
           </div>
        </div>
      </section>

      <section id="section12" class="space-y-12">
        <div class="space-y-4">
           <h2 class="text-3xl font-black font-poppins text-slate-900">5. Going Live</h2>
           <p class="text-lg font-medium text-slate-500">Transition from sandbox to real transactions.</p>
        </div>
        <div class="p-12 rounded-[3.5rem] bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-2xl relative overflow-hidden group">
           <div class="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div class="space-y-8">
                 <h3 class="text-4xl font-black leading-tight">Ready for <br/>Production?</h3>
                 <p class="text-emerald-50 text-lg font-medium opacity-80">Change your environment to 'production' and add live keys.</p>
              </div>
              <div class="hidden md:block">
                 <div class="p-8 bg-black/20 backdrop-blur-xl rounded-[2.5rem] border border-white/10">
                    <pre class="text-[10px] text-emerald-200 font-mono leading-loose"><code>const umoja = new UmojaPay({
  apiKey: LIVE_KEY,
  apiSecret: LIVE_SECRET,
  environment: 'production'
});</code></pre>
                 </div>
              </div>
           </div>
           <div class="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] -mr-48 -mt-48"></div>
        </div>
      </section>

      <section id="section15" class="space-y-12">
        <div class="space-y-4">
           <h2 class="text-3xl font-black font-poppins text-slate-900">6. Resources & Support</h2>
           <p class="text-lg font-medium text-slate-500">Final checks and common questions.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div v-for="faq in [
              {q: 'Which networks are supported?', a: 'M-Pesa, TigoPesa, Airtel Money, and Halopesa are all supported.'},
              {q: 'I get a 401 Unauthorized?', a: 'Check your API Keys and ensure you are using the right environment.'}
           ]" :key="faq.q" class="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 hover:bg-white transition-all shadow-sm">
              <h4 class="font-black text-slate-900 mb-3">{{ faq.q }}</h4>
              <p class="text-sm text-slate-500 font-medium">{{ faq.a }}</p>
           </div>
        </div>

        <div class="p-16 rounded-[4rem] bg-slate-900 text-white text-center space-y-8 relative overflow-hidden shadow-2xl mt-12">
           <div class="relative z-10 max-w-2xl mx-auto">
              <h3 class="text-4xl font-black mb-4">Join the community</h3>
              <p class="text-slate-400 font-medium mb-10">UmojaPay enables Tanzanian developers to integrate faster.</p>
              <div class="flex flex-col sm:flex-row justify-center items-center gap-4">
                 <button @click="scrollTo('section6')" class="px-10 py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-emerald-500 transition-all">Get Started</button>
                 <a href="https://github.com/BONIFACE6325/UmojaPaySDK" target="_blank" class="px-10 py-5 bg-white/5 border border-white/10 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-white/10">GitHub</a>
              </div>
           </div>
           <div class="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] -mr-48 -mt-48"></div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.font-poppins { font-family: 'Poppins', sans-serif; }
section { scroll-margin-top: 100px; }
.animate-fade-up {
  animation: fade-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes fade-up {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
