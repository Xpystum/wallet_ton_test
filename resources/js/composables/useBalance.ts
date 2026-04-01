import { ref, onMounted, onUnmounted } from 'vue';
import { Address, fromNano } from '@ton/core';
import tonClient from '@/services/tonClient';

export function useBalance(address: string) {
    const balance = ref('0');
    const loading = ref(true);
    const error = ref('');

    let intervalId: ReturnType<typeof setInterval> | null = null;

    async function fetchBalance() {
        if (!address) return;
        try {
            const result = await tonClient.getBalance(Address.parse(address));
            balance.value = fromNano(result);
            error.value = '';
        } catch (e: any) {
            error.value = 'Не удалось загрузить баланс';
        } finally {
            loading.value = false;
        }
    }

    onMounted(() => {
        fetchBalance();
        intervalId = setInterval(fetchBalance, 15000);
    });

    onUnmounted(() => {
        if (intervalId) clearInterval(intervalId);
    });

    return { balance, loading, error, refresh: fetchBalance };
}
