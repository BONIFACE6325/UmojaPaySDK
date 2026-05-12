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
  <component :is="layout" :key="$route.path">
    <div :key="$route.path" :class="auth.isAuthenticated ? '' : 'max-w-7xl mx-auto px-4 lg:px-0 py-10'">
      <DocsContent :showSidebar="!auth.isAuthenticated" />
    </div>
  </component>
</template>

<style scoped>
</style>
