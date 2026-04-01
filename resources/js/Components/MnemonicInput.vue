<script setup lang="ts">
import { ref, computed } from 'vue';

const emit = defineEmits<{
    submit: [words: string[]];
}>();

const words = ref<string[]>(Array(24).fill(''));

const allFilled = computed(() => words.value.every((w) => w.trim().length > 0));

function handlePaste(event: ClipboardEvent, index: number) {
    const text = event.clipboardData?.getData('text')?.trim();
    if (!text) return;

    const pasted = text.split(/\s+/);
    if (pasted.length > 1) {
        event.preventDefault();
        for (let i = 0; i < 24; i++) {
            words.value[i] = pasted[i] ?? '';
        }
    }
}

function submit() {
    if (allFilled.value) {
        emit('submit', words.value.map((w) => w.trim().toLowerCase()));
    }
}
</script>

<template>
    <div class="space-y-6">
        <p class="text-sm text-slate-400">
            Введите 24 слова мнемонической фразы. Можно вставить всю фразу целиком в первое поле.
        </p>

        <div class="grid grid-cols-3 gap-2">
            <div
                v-for="(_, index) in 24"
                :key="index"
                class="flex items-center gap-2"
            >
                <span class="min-w-[1.5rem] text-right text-xs font-mono text-slate-500">{{ index + 1 }}</span>
                <input
                    v-model="words[index]"
                    type="text"
                    class="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-colors duration-200"
                    :placeholder="`Слово ${index + 1}`"
                    @paste="handlePaste($event, index)"
                />
            </div>
        </div>

        <button
            :disabled="!allFilled"
            class="w-full rounded-xl bg-amber-500 px-4 py-3.5 text-sm font-semibold text-slate-900 transition-all duration-200 hover:bg-amber-400 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-amber-500"
            @click="submit"
        >
            Импортировать
        </button>
    </div>
</template>
