<script setup lang="ts">
import { ref, onMounted } from 'vue';

const isDark = ref(false);

const toggleTheme = () => {
  isDark.value = !isDark.value;
  applyTheme();
};

const applyTheme = () => {
  const html = document.documentElement;
  if (isDark.value) {
    html.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  } else {
    html.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }
};

onMounted(() => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    isDark.value = savedTheme === 'dark';
  } else {
    isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  applyTheme();
});
</script>

<template>
  <button @click="toggleTheme" 
    class="relative w-14 h-8 bg-slate-200 dark:bg-white/10 rounded-full p-1 transition-all duration-500 hover:scale-105 active:scale-95 group shadow-inner"
    :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
  >
    <!-- Slider Background Glow -->
    <div class="absolute inset-0 rounded-full blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity" 
      :class="isDark ? 'bg-emerald-500/20' : 'bg-amber-500/20'"></div>

    <!-- Toggle Handle -->
    <div 
      class="relative w-6 h-6 rounded-full flex items-center justify-center transition-all duration-500 transform"
      :class="isDark ? 'translate-x-6 bg-[#0a0a0c] shadow-lg' : 'translate-x-0 bg-white shadow-md'"
    >
      <i v-if="isDark" class="ti ti-moon-stars text-emerald-500 text-sm"></i>
      <i v-else class="ti ti-sun-filled text-amber-500 text-sm"></i>
    </div>

    <!-- Invisible HUD Icons -->
    <div class="absolute inset-0 flex items-center justify-between px-2 pointer-events-none opacity-20">
      <i class="ti ti-sun-filled text-[10px]" :class="!isDark ? 'text-amber-500' : 'text-slate-400'"></i>
      <i class="ti ti-moon-stars text-[10px]" :class="isDark ? 'text-emerald-500' : 'text-slate-400'"></i>
    </div>
  </button>
</template>

<style scoped>
button { border: 1px solid rgba(0,0,0,0.05); }
.dark button { border: 1px solid rgba(255,255,255,0.05); }
</style>
