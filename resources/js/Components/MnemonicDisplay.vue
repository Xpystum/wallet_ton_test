<script setup lang="ts">
defineProps<{
    words: string[];
}>();

defineEmits<{
    confirm: [];
}>();
</script>

<template>
    <div class="space-y-6">
        <div class="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-300">
            <svg class="mb-2 h-5 w-5 text-amber-400 inline-block mr-1" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            Запишите эти 24 слова и храните в безопасном месте. Они нужны для восстановления кошелька.
        </div>

        <div class="grid grid-cols-3 gap-2">
            <div
                v-for="(word, index) in words"
                :key="index"
                class="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2.5 text-sm"
            >
                <span class="min-w-[1.5rem] text-right text-xs font-mono text-slate-500">{{ index + 1 }}</span>
                <span class="font-medium text-slate-100">{{ word }}</span>
            </div>
        </div>

        <button
            class="w-full rounded-xl bg-amber-500 px-4 py-3.5 text-sm font-semibold text-slate-900 transition-all duration-200 hover:bg-amber-400 active:scale-[0.98] cursor-pointer"
            @click="$emit('confirm')"
        >
            Я записал фразу
        </button>
    </div>
</template>
