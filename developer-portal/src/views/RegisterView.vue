<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth'; // Keep this import as `auth.register` is used

const router = useRouter(); // Moved up as per snippet

const email = ref('');
const password = ref('');
const organization = ref('');
const error = ref('');
const auth = useAuthStore(); // Keep this as `auth.register` is used

const register = async () => {
    try {
        await auth.register({ email: email.value, password: password.value, organization: organization.value });
        router.push('/login');
    } catch (e: any) {
        error.value = e.response?.data?.error || 'Registration failed';
    }
};
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6 relative overflow-hidden font-inter">
    <!-- Background Decor (Soft Light Blurs) -->
    <div class="absolute top-1/4 -right-20 w-96 h-96 bg-emerald-100/50 blur-[120px] rounded-full pointer-events-none"></div>
    <div class="absolute bottom-1/4 -left-20 w-96 h-96 bg-indigo-100/40 blur-[100px] rounded-full pointer-events-none"></div>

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
          <h2 class="text-3xl font-black tracking-tight text-slate-900 mb-2 font-poppins">Provision Access</h2>
          <p class="text-slate-500 font-bold italic text-sm">Join the UmojaPay infrastructure</p>
        </div>

        <form @submit.prevent="register" class="space-y-6">
          <div class="space-y-2">
            <label class="block text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-1">Organization Name</label>
            <input 
              v-model="organization" 
              type="text" 
              placeholder="e.g. Acme Corp"
              class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm text-slate-900 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 outline-none transition-all placeholder:text-slate-300" 
            >
          </div>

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
            <label class="block text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-1">Password</label>
            <input 
              v-model="password" 
              type="password" 
              placeholder="••••••••"
              class="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm text-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all placeholder:text-slate-300" 
              required
            >
          </div>

          <div v-if="error" class="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-tight text-center">
            {{ error }}
          </div>

          <button type="submit" class="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-emerald-500/20 text-sm uppercase tracking-widest mt-4">
            Initialize Provisioning
          </button>
        </form>

        <p class="mt-10 text-center text-slate-400 text-xs font-black uppercase tracking-[0.2em]">
          Already provisioned? 
          <router-link to="/login" class="text-emerald-600 hover:text-emerald-700 ml-1">Authenticate</router-link>
        </p>
      </div>
    </div>
  </div>
</template>
