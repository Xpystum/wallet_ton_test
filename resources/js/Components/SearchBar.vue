<script setup lang="ts">
import { ref, watch } from 'vue';

const emit = defineEmits<{
    search: [query: string];
}>();

const query = ref('');
let timeout: ReturnType<typeof setTimeout> | null = null;

watch(query, (val) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => {
        emit('search', val.trim());
    }, 300);
});
</script>

<template>
    <div class="relative">
        <svg class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input
            v-model="query"
            type="text"
            placeholder="Поиск по адресу, сумме, комментарию..."
            class="w-full rounded-xl border border-slate-800 bg-slate-900/50 pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:border-amber-500/40 focus:outline-none focus:ring-1 focus:ring-amber-500/20 transition-colors duration-200"
        />
    </div>
</template>
