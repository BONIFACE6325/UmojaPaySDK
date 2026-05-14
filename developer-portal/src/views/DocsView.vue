<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '../stores/auth';
import PublicLayout from '../layouts/PublicLayout.vue';
import DashboardLayout from '../layouts/DashboardLayout.vue';
import DocsContent from '../components/DocsContent.vue';

const auth = useAuthStore();
const layout = computed(() => auth.isAuthenticated ? DashboardLayout : PublicLayout);
</script>

<template>
  <div class="min-h-screen bg-[#f1f3f5] dark:bg-[#0f0f0f]">
    <DocsContent :showSidebar="true" />
  </div>
</template>

<style scoped>
</style>
