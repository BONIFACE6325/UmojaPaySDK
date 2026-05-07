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
const activeLang = ref('javascript'); // Current selected language for code tabs
const activeLifecycleTab = ref<'sandbox' | 'production'>('sandbox'); // Current selected tab for transaction lifecycle

// Mobile bottom sheet state
const isBottomSheetOpen = ref(false);
const isMobile = ref(false);

const sections = [
  { id: 'section2', title: '2. Quick Start' },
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
  { id: 'section19', title: '19. Troubleshooting' },
  { id: 'section20', title: '20. Examples' },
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

    <!-- Mobile Bottom Navigation Bar (App-style) -->
    <div class="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-2xl">
      <!-- Main Bottom Nav Tabs -->
      <div class="flex items-center justify-around px-2 py-2">
        <!-- Quick Navigation Items (First 3 sections) -->
        <button
          @click="scrollTo('section3')"
          class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100"
          :class="activeSection === 'section3' ? 'text-emerald-600' : 'text-slate-500'"
        >
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span class="text-xs font-medium">Intro</span>
        </button>

        <button
          @click="scrollTo('section6')"
          class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100"
          :class="activeSection === 'section6' ? 'text-emerald-600' : 'text-slate-500'"
        >
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span class="text-xs font-medium">Install</span>
        </button>

        <button
          @click="scrollTo('section7')"
          class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100"
          :class="activeSection === 'section7' ? 'text-emerald-600' : 'text-slate-500'"
        >
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span class="text-xs font-medium">Start</span>
        </button>

        <button
          @click="scrollTo('section9')"
          class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100"
          :class="activeSection === 'section9' ? 'text-emerald-600' : 'text-slate-500'"
        >
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span class="text-xs font-medium">Flow</span>
        </button>

        <!-- More Button -->
        <button
          @click="toggleBottomSheet"
          class="flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-all duration-200 active:bg-slate-100"
          :class="isBottomSheetOpen ? 'text-emerald-600 bg-emerald-50' : 'text-slate-500'"
        >
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span class="text-xs font-medium">More</span>
        </button>
      </div>
    </div>

    <!-- Expandable More Menu (Bottom Sheet) -->
    <div
      v-show="isBottomSheetOpen"
      @click="isBottomSheetOpen = false"
      class="lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
    ></div>

    <div
      class="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 max-h-[60vh] overflow-hidden"
      :class="isBottomSheetOpen ? 'translate-y-0' : 'translate-y-full'"
      style="margin-bottom: 0;"
    >
      <!-- Handle Bar -->
      <div class="flex justify-center pt-3 pb-2">
        <div class="w-12 h-1.5 bg-slate-300 rounded-full"></div>
      </div>

      <!-- Header -->
      <div class="px-6 py-3 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-900">All Sections</h3>
          <p class="text-xs text-slate-500 mt-0.5">Navigate to any section</p>
        </div>
        <button
          @click="isBottomSheetOpen = false"
          class="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Navigation List (Scrollable) -->
      <nav class="overflow-y-auto scrollbar-custom px-4 py-3 space-y-1 pb-20" style="max-height: calc(60vh - 100px);">
        <button
          v-for="s in sections"
          :key="s.id"
          @click="scrollTo(s.id)"
          class="w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-between"
          :class="activeSection === s.id
            ? 'bg-emerald-500 text-white shadow-md'
            : 'text-slate-700 hover:bg-slate-100 active:bg-slate-200'"
        >
          <span>{{ s.title }}</span>
          <svg
            v-if="activeSection === s.id"
            class="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fill-rule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clip-rule="evenodd"
            />
          </svg>
          <svg
            v-else
            class="w-5 h-5 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </nav>
    </div>

    <!-- Main Content -->
    <div class="flex-1 space-y-32 pb-40">
      
      <!-- SECTION 2: Quick Start -->
      <section id="section2" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section2' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
          <span>Get Started</span>
          <span class="w-1 h-1 rounded-full bg-emerald-500"></span>
          <span>5 Minutes</span>
        </div>
        <h2 class="text-4xl font-black font-poppins text-slate-900">2. Quick Start 🚀</h2>
        
        <!-- GitHub Badges -->
        <div class="flex flex-wrap gap-2 mb-8">
           <div class="flex items-center bg-slate-900 text-white rounded-lg overflow-hidden border border-white/10 text-[10px] font-bold">
              <span class="px-2 py-1 bg-white/10">github</span>
              <span class="px-2 py-1 text-emerald-400">v1.2.4</span>
           </div>
           <div class="flex items-center bg-slate-900 text-white rounded-lg overflow-hidden border border-white/10 text-[10px] font-bold">
              <span class="px-2 py-1 bg-white/10">stars</span>
              <span class="px-2 py-1 text-yellow-400">1.2k</span>
           </div>
           <div class="flex items-center bg-slate-900 text-white rounded-lg overflow-hidden border border-white/10 text-[10px] font-bold">
              <span class="px-2 py-1 bg-white/10">license</span>
              <span class="px-2 py-1 text-blue-400">MIT</span>
           </div>
        </div>

        <p class="text-lg font-medium text-slate-600">Get your first payment working in less than 5 minutes. Use our native SDKs for the fastest integration.</p>

        <!-- Library Download Center -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
           <div class="group p-6 rounded-[2rem] bg-amber-500/[0.03] border border-amber-500/10 hover:border-amber-500/30 transition-all cursor-pointer">
              <div class="flex justify-between items-start mb-4">
                 <div class="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-2xl">🟨</div>
                 <span class="text-[10px] font-black text-amber-600/50 uppercase tracking-widest">JS / Node.js</span>
              </div>
              <h4 class="text-lg font-black text-slate-900 mb-1">Node.js SDK</h4>
              <p class="text-xs text-slate-500 font-medium mb-4">Perfect for Vue, React, or Express backends.</p>
              <div class="flex items-center space-x-2">
                 <a href="/downloads/umojapay-js-sdk.zip" download class="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 transition-colors inline-block text-center">Download .ZIP</a>
                 <button class="p-2 text-slate-400 hover:text-slate-900 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-4m0 0l4-4m-4 4H3"></path></svg></button>
              </div>
           </div>
           
           <div class="group p-6 rounded-[2rem] bg-indigo-500/[0.03] border border-indigo-500/10 hover:border-indigo-500/30 transition-all cursor-pointer">
              <div class="flex justify-between items-start mb-4">
                 <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-2xl">🐘</div>
                 <span class="text-[10px] font-black text-indigo-600/50 uppercase tracking-widest">PHP / Laravel</span>
              </div>
              <h4 class="text-lg font-black text-slate-900 mb-1">PHP SDK</h4>
              <p class="text-xs text-slate-500 font-medium mb-4">Native library for PHP 7.4+ and Laravel.</p>
              <div class="flex items-center space-x-2">
                 <a href="/downloads/umojapay-php-sdk.zip" download class="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-colors inline-block text-center">Download .ZIP</a>
                 <button class="p-2 text-slate-400 hover:text-slate-900 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-4m0 0l4-4m-4 4H3"></path></svg></button>
              </div>
           </div>
        </div>
        
        <div class="space-y-6">
          <!-- Step 1: Install -->
          <div class="p-6 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-sm">
            <h4 class="text-sm font-black uppercase tracking-tight text-slate-400">Step 1: Install the SDK</h4>
            <div class="flex items-center space-x-2 mb-4">
              <button @click="activeLang = 'javascript'" :class="activeLang === 'javascript' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-500'" class="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all">Node.js</button>
              <button @click="activeLang = 'php'" :class="activeLang === 'php' ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'" class="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all">PHP</button>
            </div>

            <div v-if="activeLang === 'javascript'" class="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100 group">
              <code class="text-emerald-600 font-mono font-bold text-sm">npm install @umojapay/sdk</code>
              <button @click="copyToClipboard('npm install @umojapay/sdk', 'qs1')" class="text-slate-400 opacity-0 group-hover:opacity-100">
                <svg v-if="copiedId === 'qs1'" class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
              </button>
            </div>
            
            <div v-if="activeLang === 'php'" class="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100 group">
              <code class="text-indigo-600 font-mono font-bold text-sm">composer require umojapay/sdk-php</code>
              <button @click="copyToClipboard('composer require umojapay/sdk-php', 'qs1_php')" class="text-slate-400 opacity-0 group-hover:opacity-100">
                <svg v-if="copiedId === 'qs1_php'" class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
              </button>
            </div>
          </div>

          <div class="p-6 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-sm">
            <h4 class="text-sm font-black uppercase tracking-tight text-slate-400">Step 2: Copy this Code</h4>
            
            <!-- JS Version -->
            <div v-if="activeLang === 'javascript'" class="bg-[#020617] rounded-xl overflow-hidden relative group">
              <button @click="copyToClipboard('const { UmojaPay } = require(\'@umojapay/sdk\');\n\nconst umoja = new UmojaPay({ apiKey: \'YOUR_KEY\', apiSecret: \'YOUR_SECRET\', environment: \'sandbox\' });\n\numoja.requestPayment({\n  phone: \'255754123456\',\n  amount: 1000,\n  reference: \'TEST_\' + Date.now()\n}).then(console.log);', 'qs2')" class="absolute top-3 right-3 text-white/40 hover:text-white transition-colors z-10">
                {{ copiedId === 'qs2' ? 'Copied!' : 'Copy' }}
              </button>
              <pre class="p-6 text-[12px] text-blue-300 font-mono overflow-x-auto whitespace-pre"><code>const { UmojaPay } = require('@umojapay/sdk');

const umoja = new UmojaPay({ 
  apiKey: 'YOUR_KEY', 
  apiSecret: 'YOUR_SECRET',
  environment: 'sandbox' 
});

umoja.requestPayment({
  phone: '255754123456', 
  amount: 1000,
  reference: 'TEST_' + Date.now()
}).then(console.log);</code></pre>
            </div>

            <!-- PHP Version -->
            <div v-if="activeLang === 'php'" class="bg-[#020617] rounded-xl overflow-hidden relative group">
              <button @click="copyToClipboard('require_once \'vendor/autoload.php\';\nuse UmojaPay\\UmojaPay;\n\n$umoja = new UmojaPay([\n    \'apiKey\' => \'YOUR_KEY\',\n    \'apiSecret\' => \'YOUR_SECRET\',\n    \'environment\' => \'sandbox\'\n]);\n\n$res = $umoja->requestPayment([\n    \'phone\' => \'255754123456\',\n    \'amount\' => 1000,\n    \'reference\' => \'TEST_\' . time()\n]);', 'qs2_php')" class="absolute top-3 right-3 text-white/40 hover:text-white transition-colors z-10">
                {{ copiedId === 'qs2_php' ? 'Copied!' : 'Copy' }}
              </button>
              <pre class="p-6 text-[12px] text-indigo-300 font-mono overflow-x-auto whitespace-pre"><code>require_once 'vendor/autoload.php';
use UmojaPay\UmojaPay;

$umoja = new UmojaPay([
    'apiKey' => 'YOUR_KEY',
    'apiSecret' => 'YOUR_SECRET',
    'environment' => 'sandbox'
]);

$res = $umoja->requestPayment([
    'phone' => '255754123456',
    'amount' => 1000,
    'reference' => 'TEST_' . time()
]);</code></pre>
            </div>
          </div>

          <div class="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
             <div class="flex items-center space-x-3 text-emerald-700 font-bold mb-2">
                <span class="text-xl">🎉</span>
                <span>You just made a payment request!</span>
             </div>
             <p class="text-sm text-emerald-600/80 font-medium ml-9">
                Your application is now connected to the UmojaPay network. Transactions will appear instantly in your dashboard.
             </p>
          </div>
        </div>
      </section>

      <!-- SECTION 3: Introduction -->
      <section id="section3" class="space-y-6 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section3' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-[10px] font-black text-purple-500 uppercase tracking-widest">
          <span>Section 3</span>
          <span class="w-1 h-1 rounded-full bg-emerald-500"></span>
          <span>Intro</span>
        </div>
        <h2 class="text-4xl font-black font-poppins text-slate-900">3. Introduction</h2>
        <div class="prose max-w-none space-y-6 font-medium text-slate-600 leading-relaxed text-lg">
          <p>
            UmojaPay is a high-performance SDK designed to simplify mobile money integration for Tanzanian developers. It acts as a standardized bridge between your application and complex payment gateways.
          </p>
          <div class="p-8 rounded-[2.5rem] bg-indigo-50 border border-indigo-100 shadow-sm">
             <h4 class="text-sm font-black text-indigo-600 uppercase tracking-widest mb-4">The Bridge to ClickPesa</h4>
             <p class="text-base text-slate-700 font-bold leading-relaxed">
                Most developers in Tanzania use <strong>ClickPesa</strong> because it is already integrated with all MNOs. However, ClickPesa's raw API requires complex checksum generation and token management.
             </p>
             <div class="p-6 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-start space-x-4">
                <span class="text-2xl mt-1">💡</span>
                <p class="text-sm font-bold text-indigo-700 leading-relaxed">
                   <strong>UmojaPay handles the complexity.</strong> We manage JWT tokens, HMAC-SHA256 signatures, and phone number normalization automatically.
                </p>
             </div>
          </div>
        </div>
      </section>

      <!-- SECTION 4: Conceptual Overview -->
      <section id="section4" class="space-y-10 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section4' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">4. How UmojaPay Works</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="p-8 rounded-3xl border border-red-500/10 bg-red-500/[0.02]">
            <h4 class="text-red-500 font-black text-sm uppercase tracking-widest mb-4">Direct Integration (Hard)</h4>
            <ul class="space-y-3 text-xs opacity-60 font-bold">
              <li class="flex items-center"><span class="mr-2">❌</span> Manual signature generation</li>
              <li class="flex items-center"><span class="mr-2">❌</span> complex token refresh logic</li>
              <li class="flex items-center"><span class="mr-2">❌</span> 4 sets of auth credentials</li>
              <li class="flex items-center"><span class="mr-2">❌</span> No central sandbox for testing</li>
            </ul>
          </div>
          <div class="p-8 rounded-3xl border border-green-500/10 bg-green-500/[0.02]">
            <h4 class="text-green-500 font-black text-sm uppercase tracking-widest mb-4">UmojaPay SDK (Easy)</h4>
            <ul class="space-y-3 text-xs opacity-80 font-bold">
              <li class="flex items-center"><span class="mr-2">✅</span> One clean API for all MNOs</li>
              <li class="flex items-center"><span class="mr-2">✅</span> Automatic Signature handling</li>
              <li class="flex items-center"><span class="mr-2">✅</span> Single dashboard for all transactions</li>
              <li class="flex items-center"><span class="mr-2">✅</span> Instant Sandbox simulation</li>
            </ul>
          </div>
        </div>
        <div class="p-10 rounded-[2.5rem] bg-slate-50 border border-slate-100 text-center shadow-inner relative overflow-hidden">
           <!-- Light ray effect -->
           <div class="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-emerald-500/5 to-transparent skew-x-12 blur-3xl pointer-events-none"></div>
           
           <!-- Revised Diagram Flow -->
           <div class="flex flex-wrap items-center justify-center gap-6 text-[10px] font-black uppercase tracking-tighter text-slate-400 relative z-10">
              <div class="flex flex-col items-center gap-2">
                 <div class="px-5 py-3 bg-white border border-slate-100 rounded-2xl shadow-sm font-bold text-slate-600">Your App</div>
                 <span class="text-[8px] text-slate-400 font-black">DEVELOPER</span>
              </div>
              
              <svg class="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              
              <div class="flex flex-col items-center">
                  <div class="px-6 py-3 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-500/20 font-black tracking-widest">
                      UmojaPay SDK
                  </div>
                  <span class="text-[8px] mt-2 text-indigo-500 font-black tracking-widest">SDK</span>
              </div>

              <svg class="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>

              <div class="flex flex-col items-center">
                  <div class="px-6 py-3 bg-emerald-600 text-white rounded-2xl shadow-xl shadow-emerald-500/20 font-black tracking-widest">
                      UmojaPay Gateway
                  </div>
                  <span class="text-[8px] mt-2 text-emerald-600 font-black tracking-widest">PLATFORM</span>
              </div>
              
              <svg class="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              
              <div class="grid grid-cols-2 gap-2 opacity-50">
                  <div class="px-3 py-2 bg-slate-100 rounded-xl text-[9px]">M-Pesa</div>
                  <div class="px-3 py-2 bg-slate-100 rounded-xl text-[9px]">Tigo</div>
                  <div class="px-3 py-2 bg-slate-100 rounded-xl text-[9px]">Airtel</div>
                  <div class="px-3 py-2 bg-slate-100 rounded-xl text-[9px]">Halotel</div>
              </div>
           </div>
        </div>
      </section>

      <!-- SECTION 5: Prerequisites -->
      <section id="section5" class="space-y-6 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section5' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">5. Getting Your Keys</h2>
        <div class="space-y-4 font-medium text-slate-600">
           <p>To use UmojaPay, you need to register and create a project in the <strong>Developer Dashboard</strong>.</p>
           <div class="p-6 rounded-3xl bg-white border border-slate-100 space-y-4">
              <div class="flex items-center space-x-4">
                 <div class="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black">1</div>
                 <p>Create an account and login.</p>
              </div>
              <div class="flex items-center space-x-4">
                 <div class="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black">2</div>
                 <p>Create a <strong>New Application</strong> (e.g., "My Online Shop").</p>
              </div>
              <div class="flex items-center space-x-4">
                 <div class="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black">3</div>
                 <p>Your <strong>API Key</strong> and <strong>Secret Key</strong> will be generated instantly.</p>
              </div>
           </div>
        </div>
      </section>

      <!-- SECTION 6: Installation -->
      <section id="section6" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section6' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">6. Detailed Installation</h2>
        <div class="space-y-6">
           <div v-if="activeLang === 'javascript'" class="p-6 rounded-2xl bg-white border border-slate-200 flex items-center justify-between group h-20 shadow-sm transition-all hover:border-emerald-500/30">
              <code class="text-emerald-600 font-mono font-bold text-lg">npm install @umojapay/sdk</code>
              <button @click="copyToClipboard('npm install @umojapay/sdk', 'i1')" class="p-2 rounded-lg bg-slate-50 text-slate-400 opacity-0 group-hover:opacity-100">Copy</button>
           </div>
           
           <div v-if="activeLang === 'php'" class="p-6 rounded-2xl bg-white border border-slate-200 flex items-center justify-between group h-20 shadow-sm transition-all hover:border-emerald-500/30">
              <code class="text-indigo-600 font-mono font-bold text-lg">composer require umojapay/sdk-php</code>
              <button @click="copyToClipboard('composer require umojapay/sdk-php', 'i1_php')" class="p-2 rounded-lg bg-slate-50 text-slate-400 opacity-0 group-hover:opacity-100">Copy</button>
           </div>
        </div>
      </section>

      <!-- SECTION 7: First Payment -->
      <section id="section7" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section7' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-4xl font-black font-poppins text-slate-900">7. First Payment (Sandbox)</h2>
        <div class="p-6 rounded-2xl bg-yellow-500/5 border border-yellow-500/10">
           <p class="text-sm font-bold text-yellow-500 opacity-80 leading-relaxed">
              Before you begin, register at the **[UmojaPay Developer Portal](https://github.com/BONIFACE6325/UmojaPaySDK)** to get your sandbox credentials. This portal allows you to simulate real MNO responses.
           </p>
        </div>

        <!-- Language Tabs -->
        <div class="flex items-center space-x-4 mb-4 overflow-x-auto pb-2 scrollbar-hide">
           <button 
             v-for="lang in [
               { id: 'javascript', name: 'JavaScript', icon: '🟨' },
               { id: 'php', name: 'PHP', icon: '🐘' },
               { id: 'python', name: 'Python', icon: '🐍' }
             ]" 
             :key="lang.id"
             @click="activeLang = lang.id"
             class="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-sm flex items-center space-x-2 border whitespace-nowrap"
             :class="activeLang === lang.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-400 border-slate-100 hover:border-emerald-200'"
           >
             <span>{{ lang.icon }}</span>
             <span>{{ lang.name }}</span>
           </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
           <div class="space-y-6">
              <div class="relative group">
                 <div class="absolute -inset-1 bg-emerald-600 rounded-[2rem] blur opacity-5 group-hover:opacity-10 transition"></div>
                 <div class="relative rounded-[2rem] bg-[#020617] border border-white/5 overflow-hidden shadow-2xl">
                    <div class="px-8 py-4 bg-white/[0.02] border-b border-white/5 flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                       <span>Example in {{ activeLang.toUpperCase() }}</span>
                       <button @click="copyToClipboard('// Code Example...', 'c7')" class="hover:text-white transition-colors">Copy</button>
                    </div>
                    
                    <!-- JavaScript Example -->
                    <pre v-if="activeLang === 'javascript'" class="p-10 text-[13px] text-blue-300 font-mono leading-relaxed overflow-x-auto"><code><span class="text-gray-500">// 1. Load the SDK</span>
const { UmojaPay } = require('@umojapay/sdk');

const umoja = new UmojaPay({ environment: 'sandbox' });

<span class="text-gray-500">// 2. Request Payment</span>
await umoja.requestPayment({
  phone: "255754123456", 
  amount: 5000,
  reference: "INV-001"
});</code></pre>

                    <!-- PHP Example -->
                    <pre v-if="activeLang === 'php'" class="p-10 text-[13px] text-blue-300 font-mono leading-relaxed overflow-x-auto"><code><span class="text-gray-500">// 1. Load via Composer</span>
use UmojaPay\SDK;

$umoja = new SDK(['environment' => 'sandbox']);

<span class="text-gray-500">// 2. Request Payment</span>
$res = $umoja->requestPayment([
    'phone' => '255754123456',
    'amount' => 5000,
    'reference' => 'INV-001'
]);</code></pre>

                    <!-- Python Example -->
                    <pre v-if="activeLang === 'python'" class="p-10 text-[13px] text-blue-300 font-mono leading-relaxed overflow-x-auto"><code><span class="text-gray-500"># 1. Import library</span>
from umojaypay import UmojaPay

umoja = UmojaPay(environment='sandbox')

<span class="text-gray-500"># 2. Request Payment</span>
res = umoja.request_payment(
    phone='255754123456',
    amount=5000,
    reference='INV-001'
)</code></pre>
                 </div>
              </div>
              <div class="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
                 <p class="text-xs font-bold text-emerald-700 uppercase tracking-widest mb-2">Auto-Detection</p>
                 <p class="text-xs text-emerald-600/80 font-medium">You don't need to specify the provider! UmojaPay automatically detects **M-Pesa, Tigo, Airtel, or Halotel** from the prefix.</p>
              </div>
           </div>

           <!-- Phone Mockup -->
           <div class="flex flex-col items-center space-y-6">
              <div class="relative w-64 h-[500px] bg-slate-900 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl overflow-hidden ring-1 ring-white/10">
                 <div class="flex justify-between px-6 pt-4 text-[8px] text-white/40 font-bold tracking-widest uppercase">
                    <span>M-Pesa 4G</span>
                    <span>12:45</span>
                 </div>
                 <div class="p-6 flex flex-col items-center justify-center h-full space-y-6">
                    <div class="w-full bg-white rounded-2xl p-6 shadow-2xl space-y-4 animate-fade-up">
                       <h5 class="text-center text-xs font-black text-slate-900 border-b border-slate-100 pb-3 uppercase tracking-tighter">M-Pesa Payment</h5>
                       <p class="text-[11px] text-slate-600 font-bold leading-relaxed">
                          Enter PIN to pay <span class="text-red-600">5,000 TZS</span> to <span class="text-emerald-600 font-black">YourApp</span>
                       </p>
                       <div class="flex justify-center space-x-2">
                          <div v-for="i in 4" :key="i" class="w-2 h-2 rounded-full" :class="i < 3 ? 'bg-slate-900' : 'bg-slate-200'"></div>
                       </div>
                       <div class="grid grid-cols-2 gap-2 pt-2">
                          <button class="py-2 text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-400 rounded-lg">Cancel</button>
                          <button class="py-2 text-[10px] font-black uppercase tracking-widest bg-red-600 text-white rounded-lg shadow-lg">Confirm</button>
                       </div>
                    </div>
                    <p class="text-[10px] text-white/30 font-black uppercase tracking-widest text-center px-4 leading-relaxed italic">Customer See this popup</p>
                 </div>
                 <div class="absolute bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-white/20 rounded-full"></div>
              </div>
              <p class="text-xs font-black text-slate-400 uppercase tracking-widest">Visual Simulation</p>
           </div>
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
      <section id="section9" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section9' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
           <div class="space-y-4">
              <h2 class="text-3xl font-extrabold font-poppins text-slate-900">9. Transaction Lifecycle</h2>
              <p class="text-slate-600 leading-relaxed font-medium max-w-xl">
                Observe the data journey. You can switch between **Real Money** (Production Flow) and **My Sandbox** (Local testing simulation).
              </p>
           </div>
           
           <!-- Lifecycle Tabs -->
           <div class="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <button 
                @click="activeLifecycleTab = 'sandbox'"
                class="px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                :class="activeLifecycleTab === 'sandbox' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'"
              >
                My Sandbox
              </button>
              <button 
                @click="activeLifecycleTab = 'production'"
                class="px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                :class="activeLifecycleTab === 'production' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'"
              >
                Real Money
              </button>
           </div>
        </div>
        
        <!-- Interactive Transaction Flow Simulator -->
        <TransactionFlowSimulator :mode="activeLifecycleTab" />
        
        <!-- Additional Information -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div class="p-6 rounded-2xl bg-blue-50 border border-blue-100">
            <div class="text-2xl mb-3">🔐</div>
            <h4 class="font-black text-sm text-blue-600 uppercase tracking-widest mb-2">Token Authentication</h4>
            <p class="text-xs text-slate-600 font-medium">JWT tokens are generated for each session and cached for 55 minutes to optimize API calls.</p>
          </div>
          <div class="p-6 rounded-2xl bg-amber-50 border border-amber-100">
            <div class="text-2xl mb-3">📱</div>
            <h4 class="font-black text-sm text-amber-600 uppercase tracking-widest mb-2">USSD Prompt</h4>
            <p class="text-xs text-slate-600 font-medium">Customer receives a popup on their phone to enter PIN - this is the actual payment confirmation step.</p>
          </div>
          <div class="p-6 rounded-2xl bg-emerald-50 border border-emerald-100">
            <div class="text-2xl mb-3">✅</div>
            <h4 class="font-black text-sm text-emerald-600 uppercase tracking-widest mb-2">Instant Callback</h4>
            <p class="text-xs text-slate-600 font-medium">Payment status is sent back through the chain, updating your app in real-time.</p>
          </div>
        </div>
      </section>

      <!-- SECTION 10: Callbacks -->
      <section id="section10" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section10' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">10. Callbacks (Webhooks)</h2>
        <div class="prose max-w-none text-slate-600 font-medium space-y-4">
           <p>
              When a user initiates a payment, they need time to enter their PIN on their phone. This means your application shouldn't wait for the user. Instead, ClickPesa will "call you back" when the payment is successful.
           </p>
           <p>
              This callback is a <strong>POST request</strong> sent to your server. 
           </p>
        </div>

        <div class="space-y-6">
           <div class="bg-[#020617] rounded-2xl overflow-hidden shadow-2xl">
              <div class="px-8 py-4 bg-white/[0.02] border-b border-white/5 flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                 <span>Express.js Implementation</span>
                 <button @click="copyToClipboard('app.post(\'/webhook/payment\', express.json(), (req, res) => {\n  const payment = req.body;\n  \n  if (payment.status === \'SUCCESS\') {\n    console.log(`Payment confirmed for order: ${payment.reference}`);\n    // Update your database here\n  }\n  \n  res.send(\'OK\'); // Always tell ClickPesa you received it\n});', 'wh1')" class="hover:text-white transition-colors">Copy</button>
              </div>
              <pre class="p-8 text-[13px] text-blue-300 font-mono overflow-x-auto"><code>const express = require('express');
const app = express();

<span class="text-gray-500">// Listen for payments from ClickPesa</span>
app.post('/webhook/payment', express.json(), (req, res) => {
  const payment = req.body;
  
  if (payment.status === 'SUCCESS') {
    <span class="text-gray-500">// 💰 Money in the bank!</span>
    console.log(`Payment confirmed for reference: ${payment.reference}`);
    <span class="text-gray-500">// Update your database (e.g., Order.updateStatus('PAID'))</span>
  }
  
  <span class="text-gray-500">// 1. Always acknowledge receipt within 5 seconds</span>
  res.status(200).send('OK'); 
});</code></pre>
           </div>

           <div class="p-6 rounded-2xl bg-yellow-500/5 border border-yellow-500/10">
              <h5 class="text-xs font-black text-yellow-600 uppercase tracking-widest mb-2 italic">⚠️ Important Tip</h5>
              <p class="text-sm font-medium text-slate-600 leading-relaxed">
                 You need to set this URL in your ClickPesa Dashboard under **Settings → Webhooks**. If you are testing locally, use a tool like **ngrok** to get a public URL.
              </p>
           </div>
        </div>
      </section>

      <!-- SECTION 11: Error Handling -->
      <section id="section11" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section11' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">11. Error Handling</h2>
        <div class="space-y-6">
           <div class="overflow-hidden rounded-3xl border border-slate-100 bg-slate-50 shadow-sm">
              <table class="w-full text-left text-xs font-bold">
                 <thead class="bg-slate-100 font-black uppercase tracking-widest text-slate-500">
                    <tr>
                       <th class="px-8 py-4">Error Code</th>
                       <th class="px-8 py-4">What it means</th>
                    </tr>
                 </thead>
                  <tbody class="divide-y divide-slate-100">
                    <tr v-for="e in [
                       {c: 'INVALID_PHONE', s: 'Phone must be 255XXXXXXXXX format'},
                       {c: 'INVALID_AMOUNT', s: 'Amount must be positive number'},
                       {c: 'AUTH_FAILED', s: 'Your API Keys are wrong or expired'},
                       {c: 'TIMEOUT', s: 'Customer took too long to enter PIN'},
                    ]" :key="e.c">
                       <td class="px-8 py-5 text-red-600 font-mono">{{ e.c }}</td>
                       <td class="px-8 py-5 text-slate-600">{{ e.s }}</td>
                    </tr>
                 </tbody>
              </table>
           </div>
           
           <div class="bg-[#020617] rounded-2xl overflow-hidden shadow-xl">
              <div class="px-8 py-4 bg-white/[0.02] border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500">How to catch errors</div>
              <pre class="p-8 text-[13px] text-blue-300 font-mono overflow-x-auto"><code>try {
  const result = await umoja.requestPayment({...});
} catch (error) {
  <span class="text-gray-500">// Check if phone number was wrong</span>
  if (error.message.includes('phone')) {
    alert("Please enter a valid 255 phone number");
  } else {
    console.error("Payment failed:", error.message);
  }
}</code></pre>
           </div>
        </div>
      </section>

      <!-- SECTION 12: Production -->
      <section id="section12" class="space-y-10 transition-all duration-700 rounded-[3.5rem] -mx-8 px-8 py-8" :class="highlightedSection === 'section12' ? 'bg-emerald-50/50 ring-1 ring-emerald-500/20 shadow-xl shadow-emerald-500/5 highlight-pulse' : ''">
        <div class="p-12 rounded-[3.5rem] bg-gradient-to-br from-indigo-50 to-emerald-50 border border-indigo-100 relative overflow-hidden shadow-xl">
           <div class="absolute top-0 right-0 p-10"><span class="text-4xl text-emerald-600 animate-bounce">🚀</span></div>
           <h2 class="text-3xl font-black font-poppins text-slate-900 mb-4">12. Switching to Production</h2>
           <p class="text-lg opacity-80 font-medium mb-8 max-w-2xl">
              Switching from Sandbox to Production only requires changing your environment and adding ClickPesa credentials. **Your business logic remains 100% identical.**
           </p>
           
           <!-- Language Tabs -->
           <div class="flex items-center space-x-2 mb-6">
              <button 
                v-for="l in ['javascript', 'php', 'python']" 
                :key="l"
                @click="activeLang = l"
                class="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                :class="activeLang === l ? 'bg-indigo-600 text-white' : 'bg-white/50 text-slate-400 hover:text-indigo-600'"
              >
                {{ l }}
              </button>
           </div>

           <div class="space-y-8">
              <div class="bg-slate-50 rounded-3xl border border-slate-100 overflow-hidden shadow-2xl transition-all duration-500">
                <div class="px-8 py-4 bg-slate-100 border-b border-slate-100 text-[10px] font-black uppercase text-indigo-600 flex justify-between">
                   <span>Production Config ({{ activeLang }})</span>
                   <span class="opacity-50 italic">zero code changes</span>
                </div>
                
                <!-- JS Production -->
                <pre v-if="activeLang === 'javascript'" class="p-8 text-[12px] text-indigo-700 font-mono leading-relaxed overflow-x-auto"><code>const umoja = new UmojaPay({
  environment: "production",
  gateway: {
    clickpesa: {
      apiKey: process.env.CLICK_ID,
      apiSecret: process.env.CLICK_KEY
    }
  }
});</code></pre>

                <!-- PHP Production -->
                <pre v-if="activeLang === 'php'" class="p-8 text-[12px] text-indigo-700 font-mono leading-relaxed overflow-x-auto"><code>$umoja = new SDK([
    'environment' => 'production',
    'gateway' => [
        'clickpesa' => [
            'apiKey' => $_ENV['CLICK_ID'],
            'apiSecret' => $_ENV['CLICK_KEY']
        ]
    ]
]);</code></pre>

                <!-- Python Production -->
                <pre v-if="activeLang === 'python'" class="p-8 text-[12px] text-indigo-700 font-mono leading-relaxed overflow-x-auto"><code>umoja = UmojaPay(
    environment='production',
    gateway={
        'clickpesa': {
            'apiKey': os.getenv('CLICK_ID'),
            'apiSecret': os.getenv('CLICK_KEY')
        }
    }
)</code></pre>
              </div>
              <p class="text-xs font-bold text-emerald-600 italic">Get your live credentials from the ClickPesa Dashboard → API Settings.</p>
           </div>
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
        <h2 class="text-3xl font-extrabold font-poppins text-slate-900">15. Security Best Practices 🔒</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div v-for="s in [
              {t: 'Hide Secrets', d: 'Never commit .env files to GitHub. Use .gitignore immediately.'},
              {t: 'Use HTTPS', d: 'Production webhooks require SSL. Use Let\'s Encrypt for free certificates.'},
              {t: 'Verify Callbacks', d: 'Always verify checksums or signatures in your webhook logic.'},
              {t: 'Server-Side Only', d: 'Never put API keys in your React/Vue/Frontend code.'},
              {t: 'Amount Validation', d: 'Always check if the callback amount matches your order total.'},
              {t: 'Key Rotation', d: 'Change your API secrets every 6 months for better safety.'}
            ]" :key="s.t" class="p-6 rounded-2xl bg-white border border-slate-100 flex flex-col items-start space-y-2 shadow-md hover:border-emerald-500/20 transition-all hover:-translate-y-1">
              <div class="flex items-center space-x-2 text-emerald-600">
                 <span class="text-lg">🛡️</span>
                 <span class="text-sm font-black uppercase tracking-tight">{{ s.t }}</span>
              </div>
              <span class="text-xs font-bold text-slate-500 leading-relaxed">{{ s.d }}</span>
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

      <!-- SECTION 19: Troubleshooting -->
      <section id="section19" class="space-y-8 transition-all duration-700 rounded-[2rem] -mx-8 px-8 py-12" :class="highlightedSection === 'section19' ? 'bg-red-50/50 ring-1 ring-red-500/20 shadow-xl shadow-red-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">19. Troubleshooting 🔧</h2>
        <div class="grid grid-cols-1 gap-6">
           <div v-for="t in [
             {i: '❓', q: 'Payment stays PENDING forever', a: 'This usually means the customer didn\'t enter their PIN or the webhook failed to reach your server. Check your callback logs.'},
             {i: '❓', q: 'I get 401 Unauthorized', a: 'Double check your API Key and Secret. Make sure you aren\'t using Sandbox keys in Production environment.'},
             {i: '❓', q: 'The phone doesn\'t show USSD prompt', a: 'Ensure the phone has a signal and the number is active. In Sandbox, use any active Vodacom/Tigo number.'},
           ]" :key="t.q" class="p-8 rounded-3xl bg-white border border-slate-100 shadow-sm flex space-x-6">
              <span class="text-2xl pt-1">{{ t.i }}</span>
              <div>
                 <h5 class="font-black text-slate-900 mb-2">{{ t.q }}</h5>
                 <p class="text-sm font-medium text-slate-600 leading-relaxed">{{ t.a }}</p>
              </div>
           </div>
        </div>
      </section>

      <!-- SECTION 20: Real-World Examples -->
      <section id="section20" class="space-y-10 transition-all duration-700 rounded-[2.5rem] -mx-8 px-8 py-12" :class="highlightedSection === 'section20' ? 'bg-indigo-50/50 ring-1 ring-indigo-500/20 shadow-xl shadow-indigo-500/5 highlight-pulse' : ''">
        <h2 class="text-3xl font-black font-poppins text-slate-900">20. Real-World Examples 💼</h2>
        <div class="space-y-12">
           <div class="space-y-4">
              <h4 class="text-xs font-black uppercase tracking-widest text-indigo-500">Example A: E-Commerce Checkout</h4>
              <div class="bg-[#020617] rounded-3xl overflow-hidden shadow-2xl">
                 <pre class="p-8 text-[12px] text-blue-300 font-mono overflow-x-auto"><code>async function checkout(cart, phone) {
  <span class="text-gray-500">// 1. Calculate total from cart</span>
  const total = cart.reduce((s, item) => s + item.price, 0);
  
  <span class="text-gray-500">// 2. Request payment</span>
  const res = await umoja.requestPayment({
    phone: phone,
    amount: total,
    reference: "ORDER_" + Date.now()
  });
  
  return { message: "Check your phone for PIN prompt!", id: res.transactionId };
}</code></pre>
              </div>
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
