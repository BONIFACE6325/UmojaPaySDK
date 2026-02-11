import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useEnvStore = defineStore('env', () => {
    // Default to sandbox
    const currentEnv = ref<'sandbox' | 'live'>(
        (localStorage.getItem('umojapay_env') as any) || 'sandbox'
    );

    const isLive = computed(() => currentEnv.value === 'live');
    const isSandbox = computed(() => currentEnv.value === 'sandbox');

    const toggleEnv = () => {
        currentEnv.value = currentEnv.value === 'sandbox' ? 'live' : 'sandbox';
        localStorage.setItem('umojapay_env', currentEnv.value);
    };

    const setEnv = (env: 'sandbox' | 'live') => {
        currentEnv.value = env;
        localStorage.setItem('umojapay_env', env);
    };

    return {
        currentEnv,
        isLive,
        isSandbox,
        toggleEnv,
        setEnv
    };
});
