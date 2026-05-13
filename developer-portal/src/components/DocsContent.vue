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
  { id: 'section10', title: '4. Webhooks' },
  { id: 'section12', title: '5. Going Live' },
  { id: 'section15', title: '6. Support' },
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
        <h1 class="text-6xl font-black font-poppins text-slate-900 tracking-tight leading-none text-left">
          Integrate Payments <br/>
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">In Minutes.</span>
        </h1>
        <p class="text-xl font-medium text-slate-600 max-w-3xl leading-relaxed text-left">
          UmojaPay provides a unified, production-ready SDK for all mobile money networks in Tanzania. One integration gives you access to M-Pesa, TigoPesa, Airtel, and Halopesa.
        </p>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl text-left">
          <a v-for="lang in [
            { name: 'Node.js', icon: '📦', color: 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100', link: '/downloads/umojapay-node-sdk.zip' },
            { name: 'PHP', icon: '🐘', color: 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100', link: '/downloads/umojapay-php-sdk.zip' },
            { name: 'Python', icon: '🐍', color: 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100', link: '/downloads/umojapay-python-sdk.zip' },
            { name: 'Java', icon: '☕', color: 'bg-orange-50 text-orange-600 border-orange-100 hover:bg-orange-100', link: '/downloads/umojapay-java-sdk.zip' }
          ]" :key="lang.name" :href="lang.link" download class="p-4 rounded-2xl border flex flex-col items-center justify-center space-y-2 transition-all hover:scale-105 group" :class="lang.color">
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

      <section id="section6" class="space-y-16">
        <div class="max-w-2xl text-left">
          <h2 class="text-4xl font-black font-poppins text-slate-900 mb-4 tracking-tight">2. Install SDK</h2>
          <p class="text-lg font-medium text-slate-500 leading-relaxed">
            Pick your preferred method to bring UmojaPay into your workflow. Whether you use package managers or prefer direct file placement, we've made it effortless.
          </p>
        </div>
        
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-16 items-start">
            <!-- Left: Installation Methods -->
            <div class="xl:col-span-5 space-y-10 text-left">
                <!-- Package Manager -->
                <div class="space-y-4">
                    <h5 class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center">
                        <span class="w-8 h-[1px] bg-slate-200 mr-3"></span>
                        Via Package Managers
                    </h5>
                    <div class="space-y-3">
                        <div class="group flex items-center justify-between bg-slate-50 p-5 rounded-[1.5rem] border border-slate-100 hover:border-emerald-500/30 transition-all">
                            <div class="flex items-center space-x-4">
                                <div class="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-lg shadow-sm">📦</div>
                                <code class="text-emerald-600 font-mono font-bold text-xs">npm install @umojapay/sdk</code>
                            </div>
                            <button @click="copyToClipboard('npm install @umojapay/sdk', 'inst1')" class="p-2 hover:bg-emerald-50 rounded-lg text-slate-400 hover:text-emerald-600 transition-all">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                            </button>
                        </div>
                        <div class="group flex items-center justify-between bg-slate-50 p-5 rounded-[1.5rem] border border-slate-100 hover:border-indigo-500/30 transition-all">
                            <div class="flex items-center space-x-4">
                                <div class="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-lg shadow-sm">🐘</div>
                                <code class="text-indigo-600 font-mono font-bold text-xs">composer require umojapay/sdk</code>
                            </div>
                            <button @click="copyToClipboard('composer require umojapay/sdk', 'inst2')" class="p-2 hover:bg-indigo-50 rounded-lg text-slate-400 hover:text-indigo-600 transition-all">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Direct Downloads -->
                <div class="space-y-4 text-left">
                    <h5 class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center">
                        <span class="w-8 h-[1px] bg-slate-200 mr-3"></span>
                        Direct ZIP Downloads
                    </h5>
                    <div class="grid grid-cols-1 gap-3">
                        <a href="/downloads/umojapay-php-sdk.zip" download class="group flex items-center justify-between p-5 bg-white border-2 border-slate-100 rounded-[2rem] hover:border-indigo-600 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500">
                            <div class="flex items-center space-x-4 text-left">
                                <div class="w-14 h-14 rounded-[1.2rem] bg-indigo-50 flex items-center justify-center text-2xl group-hover:rotate-12 transition-transform">🐘</div>
                                <div class="flex flex-col text-left">
                                    <span class="text-xs font-black text-slate-900 uppercase tracking-[0.1em]">PHP SDK V1.2.4</span>
                                    <span class="text-[10px] text-slate-400 font-bold mt-0.5 uppercase">Standalone ZIP</span>
                                </div>
                            </div>
                            <div class="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 text-slate-400">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                            </div>
                        </a>

                        <a href="/downloads/umojapay-node-sdk.zip" download class="group flex items-center justify-between p-5 bg-white border-2 border-slate-100 rounded-[2rem] hover:border-emerald-600 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500">
                            <div class="flex items-center space-x-4 text-left">
                                <div class="w-14 h-14 rounded-[1.2rem] bg-emerald-50 flex items-center justify-center text-2xl group-hover:rotate-12 transition-transform">📦</div>
                                <div class="flex flex-col text-left">
                                    <span class="text-xs font-black text-slate-900 uppercase tracking-[0.1em]">Node.js SDK V1.2.4</span>
                                    <span class="text-[10px] text-slate-400 font-bold mt-0.5 uppercase">Core Modules ZIP</span>
                                </div>
                            </div>
                            <div class="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500 text-slate-400">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                            </div>
                        </a>

                        <a href="/downloads/umojapay-python-sdk.zip" download class="group flex items-center justify-between p-5 bg-white border-2 border-slate-100 rounded-[2rem] hover:border-blue-600 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500">
                            <div class="flex items-center space-x-4 text-left">
                                <div class="w-14 h-14 rounded-[1.2rem] bg-blue-50 flex items-center justify-center text-2xl group-hover:rotate-12 transition-transform">🐍</div>
                                <div class="flex flex-col text-left">
                                    <span class="text-xs font-black text-slate-900 uppercase tracking-[0.1em]">Python SDK V1.0.1</span>
                                    <span class="text-[10px] text-slate-400 font-bold mt-0.5 uppercase">PyPi Ready ZIP</span>
                                </div>
                            </div>
                            <div class="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 text-slate-400">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                            </div>
                        </a>

                        <a href="/downloads/umojapay-java-sdk.zip" download class="group flex items-center justify-between p-5 bg-white border-2 border-slate-100 rounded-[2rem] hover:border-orange-600 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500">
                            <div class="flex items-center space-x-4 text-left">
                                <div class="w-14 h-14 rounded-[1.2rem] bg-orange-50 flex items-center justify-center text-2xl group-hover:rotate-12 transition-transform">☕</div>
                                <div class="flex flex-col text-left">
                                    <span class="text-xs font-black text-slate-900 uppercase tracking-[0.1em]">Java SDK V1.0.0</span>
                                    <span class="text-[10px] text-slate-400 font-bold mt-0.5 uppercase">Maven Artifact ZIP</span>
                                </div>
                            </div>
                            <div class="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-all duration-500 text-slate-400">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                            </div>
                        </a>
                    </div>
                </div>
            </div>

            <!-- Right: Structure Visual Guide -->
            <div class="xl:col-span-7">
                <div class="bg-slate-900 rounded-[3.5rem] p-10 shadow-2xl relative overflow-hidden group/struct min-h-[500px] text-left">
                    <div class="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px]"></div>
                    <div class="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px]"></div>

                    <div class="relative z-10 h-full flex flex-col">
                        <div class="flex items-center justify-between mb-10 text-left">
                            <div class="text-left">
                                <h5 class="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400 flex items-center mb-2">
                                    <span class="w-2 h-2 rounded-full bg-emerald-500 mr-3 animate-pulse"></span>
                                    Implementation Guide
                                </h5>
                                <p class="text-[11px] text-slate-400 font-medium">Visual file structure for manual installation.</p>
                            </div>
                            <div class="flex bg-white/5 p-1 rounded-2xl border border-white/5 overflow-x-auto no-scrollbar">
                                <button @click="activeLang = 'php'" :class="activeLang === 'php' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-500 hover:text-white'" class="px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all duration-300 shrink-0">PHP</button>
                                <button @click="activeLang = 'javascript'" :class="activeLang === 'javascript' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-500 hover:text-white'" class="px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all duration-300 shrink-0">Node.js</button>
                                <button @click="activeLang = 'python'" :class="activeLang === 'python' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-500 hover:text-white'" class="px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all duration-300 shrink-0">Python</button>
                                <button @click="activeLang = 'java'" :class="activeLang === 'java' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-500 hover:text-white'" class="px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all duration-300 shrink-0">Java</button>
                            </div>
                        </div>

                        <div class="flex-grow flex flex-col text-left">
                            <div class="bg-black/40 rounded-[2.5rem] border border-white/5 p-8 font-mono text-[11px] leading-relaxed text-slate-300 shadow-inner min-h-[280px]">
                                <div v-if="activeLang === 'php'" class="space-y-1 text-left">
                                    <div class="text-indigo-400 mb-4 font-bold uppercase tracking-widest text-[9px] text-left">Your Project Root</div>
                                    <div class="flex items-center space-x-3 text-left"><span class="text-slate-600">my-ecommerce-app/</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left"><span class="text-slate-600 text-left">├──</span> <span>index.php</span></div>
                                    <div class="flex items-center space-x-3 text-left"><span class="text-blue-400 font-bold text-left">├── libs/</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left">
                                        <span class="text-slate-600 text-left">│   └──</span> 
                                        <span class="bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded font-black italic text-left text-left">sdk-php/</span> 
                                        <span class="text-slate-700 text-[10px] font-bold uppercase tracking-tighter ml-2 text-left text-left">← Extract ZIP Here</span>
                                    </div>
                                    <div class="flex items-center space-x-3 text-left text-left"><span class="text-slate-600 text-left">│       ├──</span> <span>composer.json</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left"><span class="text-slate-600 text-left">│       └── src/</span></div>
                                    
                                    <div class="mt-8 pt-8 border-t border-white/5 text-left text-left text-left">
                                        <div class="text-slate-500 text-[9px] uppercase tracking-widest mb-3 text-left">Load it like this:</div>
                                        <div class="bg-black/40 p-4 rounded-xl border border-white/5 inline-block text-left">
                                            <code class="text-indigo-400">require './libs/sdk-php/src/UmojaPay.php';</code>
                                        </div>
                                    </div>
                                </div>

                                <div v-if="activeLang === 'javascript'" class="space-y-1 text-left">
                                    <div class="text-emerald-400 mb-4 font-bold uppercase tracking-widest text-[9px] text-left">Your Project Root</div>
                                    <div class="flex items-center space-x-3 text-left"><span class="text-slate-600 text-left">express-api-server/</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left"><span class="text-slate-600 text-left">├──</span> <span>server.js</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left text-left"><span class="text-blue-400 font-bold text-left">├── modules/</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left text-left text-left text-left">
                                        <span class="text-slate-600 text-left">│   └──</span> 
                                        <span class="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-black italic text-left text-left">sdk-js/</span> 
                                        <span class="text-slate-700 text-[10px] font-bold uppercase tracking-tighter ml-2 text-left text-left">← Extract ZIP Here</span>
                                    </div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left text-left text-left"><span class="text-slate-600 text-left text-left">│       ├──</span> <span>dist/</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left text-left text-left text-left text-left text-left text-left"><span class="text-slate-600 text-left text-left">│       └── package.json</span></div>

                                    <div class="mt-8 pt-8 border-t border-white/5 text-left text-left text-left text-left text-left">
                                        <div class="text-slate-500 text-[9px] uppercase tracking-widest mb-3 text-left">Import it like this:</div>
                                        <div class="bg-black/40 p-4 rounded-xl border border-white/5 inline-block text-left text-left text-left text-left text-left">
                                            <code class="text-emerald-400 text-left text-left text-left text-left">import { UmojaPay } from './modules/sdk-js/dist';</code>
                                        </div>
                                    </div>
                                </div>

                                <div v-if="activeLang === 'python'" class="space-y-1 text-left">
                                    <div class="text-blue-400 mb-4 font-bold uppercase tracking-widest text-[9px] text-left">Your Project Root</div>
                                    <div class="flex items-center space-x-3 text-left"><span class="text-slate-600 text-left">django-backend/</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left"><span class="text-slate-600 text-left">├──</span> <span>manage.py</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left text-left"><span class="text-blue-400 font-bold text-left">└── sdk-py/</span> </div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                                        <span class="text-slate-600 text-left text-left">    ├──</span> 
                                        <span class="bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-black italic text-left text-left text-left text-left">umojapay/</span>
                                        <span class="text-slate-700 text-[10px] font-bold uppercase tracking-tighter ml-2 text-left text-left text-left text-left">← Extract ZIP Here</span>
                                    </div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left"><span class="text-slate-600 text-left text-left text-left text-left">    │   ├── __init__.py</span></div>

                                    <div class="mt-8 pt-8 border-t border-white/5 text-left text-left text-left text-left text-left">
                                        <div class="text-slate-500 text-[9px] uppercase tracking-widest mb-3 text-left">Import it like this:</div>
                                        <div class="bg-black/40 p-4 rounded-xl border border-white/5 inline-block text-left text-left text-left text-left text-left">
                                            <code class="text-blue-400 text-left text-left text-left text-left">from sdk-py.umojapay import UmojaPay</code>
                                        </div>
                                    </div>
                                </div>

                                <div v-if="activeLang === 'java'" class="space-y-1 text-left">
                                    <div class="text-orange-400 mb-4 font-bold uppercase tracking-widest text-[9px] text-left">Your Project Root</div>
                                    <div class="flex items-center space-x-3 text-left"><span class="text-slate-600 text-left">spring-boot-app/</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left"><span class="text-slate-600 text-left">├── src/</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left text-left text-left text-left text-left text-left"><span class="text-blue-400 font-bold text-left text-left">└── libs/</span></div>
                                    <div class="flex items-center space-x-3 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                                        <span class="text-slate-600 text-left text-left text-left">    └──</span> 
                                        <span class="bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded font-black italic text-left text-left text-left text-left text-left">sdk-java/</span>
                                        <span class="text-slate-700 text-[10px] font-bold uppercase tracking-tighter ml-2 text-left text-left text-left text-left text-left">← Add to Build Path</span>
                                    </div>

                                    <div class="mt-8 pt-8 border-t border-white/5 text-left text-left text-left text-left text-left">
                                        <div class="text-slate-500 text-[9px] uppercase tracking-widest mb-3 text-left">Import it like this:</div>
                                        <div class="bg-black/40 p-4 rounded-xl border border-white/5 inline-block text-left text-left text-left text-left text-left">
                                            <code class="text-orange-400 text-left text-left text-left text-left">import com.umojapay.UmojaPay;</code>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="mt-8 p-6 bg-white/5 rounded-3xl border border-white/5 flex items-center space-x-4">
                                <div class="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 text-lg">💡</div>
                                <p class="text-[11px] text-slate-400 leading-relaxed font-medium text-left">
                                    <strong>Pro Tip:</strong> Use absolute paths when requiring the SDK to avoid path resolution errors across different server environments.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </section>

      <section id="section7" class="space-y-12">
        <div class="space-y-4 text-left">
           <h2 class="text-3xl font-black font-poppins text-slate-900">3. First Payment</h2>
           <p class="text-lg font-medium text-slate-500">How to initiate a USSD Push request from your server.</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
           <div class="space-y-8 text-left">
              <div class="p-6 rounded-[2rem] bg-slate-50 border border-slate-100">
                 <h4 class="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Configuration</h4>
                  <div class="flex items-center space-x-2 mb-6 p-1 bg-white rounded-xl border border-slate-100 w-fit overflow-x-auto no-scrollbar">
                    <button @click="activeLang = 'javascript'" :class="activeLang === 'javascript' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400'" class="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all shrink-0">Node.js</button>
                    <button @click="activeLang = 'php'" :class="activeLang === 'php' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'" class="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all shrink-0">PHP</button>
                    <button @click="activeLang = 'python'" :class="activeLang === 'python' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'" class="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all shrink-0">Python</button>
                    <button @click="activeLang = 'java'" :class="activeLang === 'java' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400'" class="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all shrink-0">Java</button>
                  </div>

                 <div v-if="activeLang === 'javascript'" class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl">
                    <pre class="p-6 text-[12px] text-emerald-400 font-mono overflow-x-auto text-left"><code>const { UmojaPay } = require('@umojapay/sdk');
const umoja = new UmojaPay({
  apiKey: 'YOUR_KEY',
  apiSecret: 'YOUR_SECRET',
  environment: 'sandbox'
});</code></pre>
                 </div>
                  <div v-if="activeLang === 'php'" class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl">
                    <pre class="p-6 text-[12px] text-indigo-400 font-mono overflow-x-auto text-left"><code>use UmojaPay\UmojaPay;
$umoja = new UmojaPay([
    'apiKey' => 'YOUR_KEY',
    'apiSecret' => 'YOUR_SECRET',
    'environment' => 'sandbox'
]);</code></pre>
                  </div>
                  <div v-if="activeLang === 'python'" class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl">
                    <pre class="p-6 text-[12px] text-blue-400 font-mono overflow-x-auto text-left"><code>from umojapay import UmojaPay
umoja = UmojaPay(
    api_key='YOUR_KEY',
    api_secret='YOUR_SECRET',
    environment='sandbox'
)</code></pre>
                  </div>
                  <div v-if="activeLang === 'java'" class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl text-left">
                    <pre class="p-6 text-[12px] text-orange-400 font-mono overflow-x-auto text-left"><code>import com.umojapay.UmojaPay;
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
                    <pre v-if="activeLang === 'javascript'" class="p-6 text-[12px] text-blue-300 font-mono text-left"><code>await umoja.requestPayment({
  phone: "255754123456", 
  amount: 5000,
  reference: "INV-001"
});</code></pre>
                    <pre v-if="activeLang === 'php'" class="p-6 text-[12px] text-blue-300 font-mono text-left"><code>$umoja->requestPayment([
    'phone' => '255754123456',
    'amount' => 5000,
    'reference' => 'INV-001'
]);</code></pre>
                    <pre v-if="activeLang === 'python'" class="p-6 text-[12px] text-blue-300 font-mono text-left"><code>umoja.request_payment(
    phone="255754123456",
    amount=5000,
    reference="INV-001"
)</code></pre>
                    <pre v-if="activeLang === 'java'" class="p-6 text-[12px] text-blue-300 font-mono text-left"><code>umoja.requestPayment(
    "255754123456",
    5000,
    "INV-001"
);</code></pre>
                 </div>
              </div>
           </div>

           <div class="sticky top-24">
              <!-- High-Fidelity Samsung Handset Mockup -->
              <div class="relative w-[300px] mx-auto group">
                 <!-- Frame with Notch -->
                 <div class="relative w-full aspect-[9/18.5] bg-[#0d0d0f] rounded-[3.5rem] p-[8px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border-[6px] border-[#1c1c21] ring-1 ring-white/10 overflow-hidden">
                    
                    <!-- Camera & Notch -->
                    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#1c1c21] rounded-b-2xl z-[70] flex items-center justify-center">
                        <div class="w-2 h-2 rounded-full bg-[#0d0d0f] mr-4"></div>
                        <div class="w-10 h-1 bg-[#2a2a31] rounded-full"></div>
                    </div>

                    <!-- Internal Screen -->
                    <div class="relative w-full h-full bg-white rounded-[2.8rem] overflow-hidden flex flex-col">
                       <!-- Status Bar -->
                       <div class="pt-4 px-8 flex justify-between items-center opacity-40">
                          <span class="text-[10px] font-black text-slate-900">12:45</span>
                          <div class="flex items-center space-x-1.5">
                             <svg class="w-3 h-3 text-slate-900" fill="currentColor" viewBox="0 0 24 24"><path d="M2 22h20V2z"/></svg>
                             <svg class="w-4 h-4 text-slate-900 rotate-90" fill="currentColor" viewBox="0 0 24 24"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"/></svg>
                          </div>
                       </div>

                       <div class="flex-1 flex flex-col items-center justify-center p-6 space-y-6">
                          <!-- USSD Prompt Card -->
                          <div class="w-full p-6 bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-50 space-y-4 animate-fade-up">
                             <div class="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-2">
                                <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                             </div>
                             
                             <div class="text-center">
                                <h4 class="text-[13px] font-black text-slate-900 uppercase tracking-widest mb-1">Authorization</h4>
                                <p class="text-[10px] text-slate-500 font-bold leading-relaxed">
                                   Confirm payment to <strong>University</strong><br/>
                                   <span class="text-blue-600 text-lg font-black mt-2 inline-block">TZS 5,000</span>
                                </p>
                             </div>

                             <div class="space-y-2 pt-2">
                                <div class="w-full py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest text-center shadow-lg shadow-slate-900/20">Pay Now</div>
                                <div class="w-full py-3 text-slate-400 text-[10px] font-black uppercase tracking-widest text-center">Cancel</div>
                             </div>
                          </div>
                       </div>

                       <!-- Home Indicator -->
                       <div class="mt-auto mb-2 flex justify-center">
                          <div class="w-32 h-1.5 bg-slate-100 rounded-full"></div>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </section>

      <section id="section9" class="space-y-12 pt-12 border-t border-slate-100">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 text-left">
           <div class="space-y-4 text-left">
              <h3 class="text-2xl font-black font-poppins text-slate-900 tracking-tight">3.1 Transaction Lifecycle Simulator</h3>
              <p class="text-lg font-medium text-slate-500 max-w-xl text-left">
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
        <div class="space-y-4 text-left">
           <h2 class="text-3xl font-black font-poppins text-slate-900">4. Webhook Masterclass <span class="text-xs bg-blue-100 text-blue-600 px-3 py-1 rounded-full ml-2 uppercase">Beginner Friendly</span></h2>
           <p class="text-lg font-medium text-slate-500">Learn how to make your app handle payments automatically while you sleep.</p>
        </div>

        <div class="grid lg:grid-cols-2 gap-8 text-left">
            <div class="space-y-6">
                <div class="p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 space-y-4 text-left">
                    <div class="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20 mb-4 text-left">
                        <svg class="w-6 h-6 text-left" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <h3 class="text-xl font-black text-slate-900">What is a Webhook?</h3>
                    <p class="text-sm text-slate-500 leading-relaxed text-left">
                        Instead of your app asking UmojaPay "Is it paid?" every second (Polling), a **Webhook** allows UmojaPay to "Push" the result to you as soon as it happens. 
                        It's like giving us your phone number so we can call you when the delivery arrives.
                    </p>
                    <div class="flex items-center space-x-4 pt-2">
                        <div class="flex -space-x-2">
                            <div class="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-blue-600">UP</div>
                            <div class="w-8 h-8 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-emerald-600">YOU</div>
                        </div>
                        <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Real-time Sync</span>
                    </div>
                </div>

                <div class="space-y-4 text-left">
                    <h4 class="text-sm font-black uppercase tracking-widest text-slate-900">How to implement:</h4>
                    <ul class="space-y-3">
                        <li v-for="(step, i) in ['Create a public URL on your server (e.g., /api/webhook)', 'Register this URL in your UmojaPay Dashboard', 'Write code to receive the POST data', 'Verify the X-Signature for security']" 
                            :key="i" class="flex items-start space-x-3 group">
                            <span class="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] flex items-center justify-center shrink-0 mt-0.5">{{ i+1 }}</span>
                            <span class="text-sm text-slate-600 group-hover:text-slate-900 transition-colors text-left">{{ step }}</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div class="space-y-4 text-left text-left">
                <div class="flex items-center justify-between mb-2">
                    <h4 class="text-xs font-black uppercase tracking-widest text-slate-400">Implementation Example</h4>
                    <div class="flex bg-slate-100 p-1 rounded-xl">
                        <button v-for="l in ['php', 'node', 'python']" :key="l" 
                                @click="activeLang = l === 'node' ? 'javascript' : l"
                                :class="((activeLang === 'javascript' && l === 'node') || activeLang === l) ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'"
                                class="px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all">
                            {{ l }}
                        </button>
                    </div>
                </div>

                <div class="bg-[#020617] rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl text-left">
                    <div class="p-4 border-b border-white/5 flex items-center justify-between text-left">
                        <div class="flex space-x-1.5 text-left">
                            <div class="w-2.5 h-2.5 rounded-full bg-rose-500/20 text-left"></div>
                            <div class="w-2.5 h-2.5 rounded-full bg-amber-500/20 text-left"></div>
                            <div class="w-2.5 h-2.5 rounded-full bg-emerald-500/20 text-left"></div>
                        </div>
                        <span class="text-[10px] font-mono text-slate-500 uppercase text-left">webhook_handler.{{ activeLang === 'javascript' ? 'js' : activeLang }}</span>
                    </div>
                    
                    <pre v-if="activeLang === 'php'" class="p-6 text-[12px] leading-relaxed overflow-x-auto text-blue-300 font-mono text-left"><code>&lt;?php
// 1. Receive the data
$payload = file_get_contents('php://input');
$data = json_decode($payload, true);

// 2. Check the status
if ($data['status'] === 'SUCCESS') {
    // Give user their items!
    $orderId = $data['reference'];
    updateDatabase($orderId, 'paid');
}

// 3. Always respond with 200 OK
http_response_code(200);
echo "Received!";</code></pre>

                    <pre v-if="activeLang === 'javascript'" class="p-6 text-[12px] leading-relaxed overflow-x-auto text-blue-300 font-mono text-left"><code>// Using Express.js
app.post('/webhook', (req, res) => {
  const data = req.body;

  if (data.status === 'SUCCESS') {
    console.log(`Payment confirmed for: ${data.reference}`);
    // Your logic here...
  }

  res.status(200).send('OK');
});</code></pre>

                    <pre v-if="activeLang === 'python'" class="p-6 text-[12px] leading-relaxed overflow-x-auto text-blue-300 font-mono text-left"><code># Using Flask
@app.route('/webhook', methods=['POST'])
def webhook():
    data = request.json
    
    if data['status'] == 'SUCCESS':
        print(f"Order {data['reference']} Paid!")
        
    return "OK", 200</code></pre>
                </div>

                <div class="p-6 rounded-2xl bg-amber-50 border border-amber-100 flex items-start space-x-4 text-left">
                    <div class="p-2 bg-amber-100 rounded-lg text-amber-600">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                    </div>
                    <div class="text-left">
                        <h5 class="text-xs font-black text-amber-900 uppercase tracking-widest mb-1">Security Tip</h5>
                        <p class="text-[11px] text-amber-800 leading-relaxed text-left">
                            Always verify the <strong>X-Signature</strong> header sent by UmojaPay to ensure the request is authentic and hasn't been tampered with.
                        </p>
                    </div>
                </div>
            </div>
        </div>
      </section>

      <section id="section12" class="space-y-12">
        <div class="space-y-4 text-left">
           <h2 class="text-3xl font-black font-poppins text-slate-900">5. Going Live</h2>
           <p class="text-lg font-medium text-slate-500">Transition from sandbox to real transactions.</p>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 text-left">
            <div class="p-12 rounded-[3.5rem] bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-2xl relative overflow-hidden group text-left">
               <div class="relative z-10 space-y-8 text-left text-left">
                  <h3 class="text-4xl font-black leading-tight text-left">Ready for <br/>Production?</h3>
                  <p class="text-emerald-50 text-lg font-medium opacity-80 text-left">Change your environment to 'production' and add live keys.</p>
                  <div class="p-8 bg-black/20 backdrop-blur-xl rounded-[2.5rem] border border-white/10 text-left">
                     <pre class="text-[10px] text-emerald-200 font-mono leading-loose text-left"><code>const umoja = new UmojaPay({
  apiKey: LIVE_KEY,
  apiSecret: LIVE_SECRET,
  environment: 'production'
});</code></pre>
                  </div>
               </div>
               <div class="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] -mr-48 -mt-48"></div>
            </div>

            <div class="space-y-6 text-left">
                <h3 class="text-2xl font-black text-slate-900 text-left">How to get Real Credentials:</h3>
                <div class="space-y-4 text-left text-left">
                    <div v-for="(step, i) in [
                        { t: 'Complete your Profile', d: 'Fill in your business name, location, and contact details in the Settings.' },
                        { t: 'Submit Verification', d: 'Upload your business registration (BRELA) or TIN certificate for KYC.' },
                        { t: 'Switch to Live Mode', d: 'Once approved, use the toggle in the Dashboard header to see your Live Keys.' }
                    ]" :key="i" class="flex items-start space-x-4 p-6 rounded-3xl bg-white border border-slate-100 hover:border-emerald-500/20 transition-all text-left">
                        <div class="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 font-black text-sm shrink-0 text-left">{{ i+1 }}</div>
                        <div class="text-left">
                            <h5 class="text-sm font-black text-slate-900 mb-1 text-left">{{ step.t }}</h5>
                            <p class="text-xs text-slate-500 font-medium leading-relaxed text-left text-left">{{ step.d }}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </section>

      <section id="section15" class="space-y-12">
        <div class="space-y-4 text-left">
           <h2 class="text-3xl font-black font-poppins text-slate-900">6. Resources & Support</h2>
           <p class="text-lg font-medium text-slate-500">Final checks and common questions.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
           <div v-for="faq in [
              {q: 'Which networks are supported?', a: 'M-Pesa, TigoPesa, Airtel Money, and Halopesa are all supported.'},
              {q: 'I get a 401 Unauthorized?', a: 'Check your API Keys and ensure you are using the right environment.'}
           ]" :key="faq.q" class="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 hover:bg-white transition-all shadow-sm text-left">
              <h4 class="font-black text-slate-900 mb-3 text-left">{{ faq.q }}</h4>
              <p class="text-sm text-slate-500 font-medium text-left">{{ faq.a }}</p>
           </div>
        </div>

        <div class="p-16 rounded-[4rem] bg-slate-900 text-white text-center space-y-8 relative overflow-hidden shadow-2xl mt-12 text-left">
           <div class="relative z-10 max-w-2xl mx-auto text-left">
              <h3 class="text-4xl font-black mb-4">Join the community</h3>
              <p class="text-slate-400 font-medium mb-10 text-left">UmojaPay enables Tanzanian developers to integrate faster.</p>
              <div class="flex flex-col sm:flex-row justify-center items-center gap-4 text-left">
                 <button @click="scrollTo('section6')" class="px-10 py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-emerald-500 transition-all text-left">Get Started</button>
                 <a href="https://github.com/BONIFACE6325/UmojaPaySDK" target="_blank" class="px-10 py-5 bg-white/5 border border-white/10 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-white/10 text-left">GitHub</a>
              </div>
           </div>
           <div class="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] -mr-48 -mt-48 text-left"></div>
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
