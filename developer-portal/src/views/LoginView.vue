<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);
const success = ref(false);
const auth = useAuthStore();
const router = useRouter();

const login = async () => {
    if (loading.value) return;
    
    loading.value = true;
    error.value = '';
    success.value = false;
    
    console.log(`[Login] Attempting authentication for ${email.value}...`);
    
    try {
        await auth.login({ email: email.value, password: password.value });
        console.log('[Login] Authentication successful');
        success.value = true;
        
        // Give a short delay for the user to see the success state
        setTimeout(() => {
            router.push('/dashboard');
        }, 1000);
    } catch (e: any) {
        console.error('[Login] Error:', e);
        error.value = e.response?.data?.error || e.message || 'Network error: Check if backend is running on port 4000';
    } finally {
        loading.value = false;
    }
};
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6 relative overflow-hidden font-inter">
    <!-- Background Decor (Soft Light Blurs) -->
    <div class="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-100/50 blur-[120px] rounded-full pointer-events-none"></div>
    <div class="absolute bottom-1/4 -right-20 w-96 h-96 bg-indigo-100/40 blur-[100px] rounded-full pointer-events-none"></div>

    <div class="max-w-md w-full relative z-10">
      <!-- Back to Site -->
      <router-link to="/" class="inline-flex items-center space-x-2 text-slate-400 hover:text-slate-900 mb-10 group transition-all">
        <svg class="w-4 h-4 group-hover:-translate-x-1 transition-transform text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M7 16l-4-4m0 0l4-4m-4 4h18"></path></svg>
        <span class="text-xs font-black uppercase tracking-[0.2em]">Exit to Platform</span>
      </router-link>

      <div class="bg-white border border-slate-200 rounded-[2.5rem] p-10 md:p-12 shadow-2xl shadow-slate-200/50">
        <div class="text-center mb-10">
          <div class="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 mx-auto mb-6">
            <span class="text-2xl font-black italic text-white font-poppins">U</span>
          </div>
          <h2 class="text-3xl font-black tracking-tight text-slate-900 mb-2 font-poppins">Infrastructure Access</h2>
          <p class="text-slate-500 font-bold italic text-sm">Authorized personnel only</p>
        </div>

        <form @submit.prevent="login" class="space-y-6">
          <div class="space-y-2">
            <label class="block text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-1">Email Address</label>
            <input 
              v-model="email" 
              type="email" 
              placeholder="name@company.com"
              class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm text-slate-900 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 outline-none transition-all placeholder:text-slate-300" 
              required
            >
          </div>

          <div class="space-y-2">
            <div class="flex justify-between items-center ml-1">
              <label class="block text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Security Key</label>
              <a href="#" class="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:text-emerald-700 transition-colors">Reset?</a>
            </div>
            <input 
              v-model="password" 
              type="password" 
              placeholder="••••••••"
              class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all placeholder:text-slate-300" 
              required
            >
          </div>

          <div v-if="error" class="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-xs font-black animate-shake uppercase tracking-tight text-center">
            {{ error }}
          </div>

          <div v-if="success" class="bg-emerald-50 border border-emerald-100 text-emerald-600 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-tight text-center">
            Access Granted! Redirecting...
          </div>

          <button 
            type="submit" 
            :disabled="loading || success"
            class="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-emerald-500/20 text-sm uppercase tracking-widest mt-4 flex items-center justify-center space-x-3"
            :class="{ 'opacity-50 cursor-not-allowed': loading || success }"
          >
            <svg v-if="loading" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            <span>{{ loading ? 'Authenticating...' : (success ? 'Welcome back' : 'Verify & Authenticate') }}</span>
          </button>
        </form>

        <p class="mt-10 text-center text-slate-400 text-xs font-black uppercase tracking-[0.2em]">
          Unregistered endpoint? 
          <router-link to="/register" class="text-emerald-600 hover:text-emerald-700 ml-1">Provision Keys</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}
.animate-shake {
  animation: shake 0.4s ease-in-out;
}
</style>
