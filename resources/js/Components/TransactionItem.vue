<script setup lang="ts">
import { computed } from 'vue';
import type { TransactionDisplay } from '@/types';
import AddressDisplay from '@/Components/AddressDisplay.vue';

const props = defineProps<{
    tx: TransactionDisplay;
}>();

const isIncoming = computed(() => props.tx.direction === 'in');
const formattedAmount = computed(() => {
    const sign = isIncoming.value ? '+' : '-';
    return `${sign}${props.tx.amount} TON`;
});
const formattedTime = computed(() => {
    return new Date(props.tx.timestamp * 1000).toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
});
</script>

<template>
    <div class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3.5 transition-colors duration-150 hover:border-slate-700 hover:bg-slate-800/50">
        <div class="flex items-center gap-3">
            <div
                :class="[
                    'flex h-9 w-9 items-center justify-center rounded-xl text-sm',
                    isIncoming ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400',
                ]"
            >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path v-if="isIncoming" stroke-linecap="round" stroke-linejoin="round" d="M12 5v14m0 0l7-7m-7 7l-7-7" />
                    <path v-else stroke-linecap="round" stroke-linejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7" />
                </svg>
            </div>
            <div>
                <div class="flex items-center gap-1.5">
                    <AddressDisplay :address="tx.address" />
                    <span v-if="tx.addressLabel" class="text-xs text-slate-500">({{ tx.addressLabel }})</span>
                    <span
                        v-if="tx.isMicroTransaction"
                        class="cursor-help"
                        title="Подозрительная микро-транзакция"
                    >
                        <svg class="h-3.5 w-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
                        </svg>
                    </span>
                </div>
                <div class="mt-0.5 text-xs text-slate-500">
                    {{ formattedTime }}
                    <span v-if="tx.comment" class="ml-1 text-slate-400">· {{ tx.comment }}</span>
                </div>
            </div>
        </div>
        <div :class="['text-sm font-semibold tabular-nums', isIncoming ? 'text-emerald-400' : 'text-red-400']">
            {{ formattedAmount }}
        </div>
    </div>
</template>
