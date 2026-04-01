<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
    address: string;
    full?: boolean;
}>();

const parts = computed(() => {
    const addr = props.address;
    if (addr.length < 10) return { start: addr, middle: '', end: '' };
    return {
        start: addr.slice(0, 4),
        middle: props.full ? addr.slice(4, -4) : '...',
        end: addr.slice(-4),
    };
});
</script>

<template>
    <span class="font-mono text-sm">
        <span class="font-semibold text-amber-400">{{ parts.start }}</span>
        <span class="text-slate-500">{{ parts.middle }}</span>
        <span class="font-semibold text-amber-400">{{ parts.end }}</span>
    </span>
</template>
