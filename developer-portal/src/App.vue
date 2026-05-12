<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const isRouterActive = ref(true);

// Hard reset the router-view on every meaningful path change
watch(() => route.path, (newPath) => {
  console.log('[App] Navigation detected to:', newPath);
  isRouterActive.value = false;
  nextTick(() => {
    isRouterActive.value = true;
    console.log('[App] Router-view re-mounted');
  });
});
</script>

<template>
  <router-view v-if="isRouterActive" :key="$route.fullPath"></router-view>
</template>
