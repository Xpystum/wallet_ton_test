<script setup lang="ts">
import { ref } from 'vue';
import { router } from '@inertiajs/vue3';
import { useWallet } from '@/composables/useWallet';
import MnemonicDisplay from '@/Components/MnemonicDisplay.vue';
import MnemonicInput from '@/Components/MnemonicInput.vue';

const { hasWallet, createWallet, importWallet } = useWallet();

type Step = 'choose' | 'creating' | 'show-mnemonic' | 'importing';

const step = ref<Step>('choose');
const mnemonic = ref<string[]>([]);
const error = ref('');
const loading = ref(false);

if (hasWallet.value) {
    router.visit('/dashboard');
}

async function handleCreate() {
    loading.value = true;
    try {
        mnemonic.value = await createWallet();
        step.value = 'show-mnemonic';
    } finally {
        loading.value = false;
    }
}

function handleMnemonicConfirm() {
    router.visit('/dashboard');
}

async function handleImport(words: string[]) {
    loading.value = true;
    error.value = '';
    try {
        const success = await importWallet(words);
        if (success) {
            router.visit('/dashboard');
        } else {
            error.value = 'Невалидная мнемоническая фраза';
        }
    } finally {
        loading.value = false;
    }
}
</script>

<template>
    <div class="flex min-h-dvh items-center justify-center bg-slate-950 p-4">
        <div class="w-full max-w-lg">
            <!-- Logo -->
            <div class="mb-10 text-center">
                <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-500/20">
                    <svg class="h-8 w-8 text-slate-900" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 013 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 013 6v3" />
                    </svg>
                </div>
                <h1 class="font-[family-name:var(--font-heading)] text-3xl font-bold text-slate-100">TON Wallet</h1>
                <p class="mt-2 text-sm text-slate-500">Testnet кошелёк</p>
            </div>

            <!-- Step: Choose -->
            <div v-if="step === 'choose'" class="space-y-3">
                <button
                    :disabled="loading"
                    class="w-full rounded-xl bg-amber-500 px-4 py-4 text-sm font-semibold text-slate-900 transition-all duration-200 hover:bg-amber-400 active:scale-[0.98] cursor-pointer disabled:opacity-50"
                    @click="handleCreate"
                >
                    Создать новый кошелёк
                </button>
                <button
                    class="w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-4 text-sm font-semibold text-slate-300 transition-all duration-200 hover:border-slate-600 hover:bg-slate-800 hover:text-slate-100 active:scale-[0.98] cursor-pointer"
                    @click="step = 'importing'"
                >
                    Импортировать существующий
                </button>
            </div>

            <!-- Step: Show Mnemonic -->
            <div v-else-if="step === 'show-mnemonic'">
                <h2 class="mb-4 font-[family-name:var(--font-heading)] text-lg font-semibold text-slate-100">Ваша мнемоническая фраза</h2>
                <MnemonicDisplay :words="mnemonic" @confirm="handleMnemonicConfirm" />
            </div>

            <!-- Step: Import -->
            <div v-else-if="step === 'importing'">
                <div class="mb-4 flex items-center gap-3">
                    <button class="text-sm text-amber-400 hover:text-amber-300 transition-colors cursor-pointer" @click="step = 'choose'">
                        <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                        </svg>
                    </button>
                    <h2 class="font-[family-name:var(--font-heading)] text-lg font-semibold text-slate-100">Импорт кошелька</h2>
                </div>

                <div v-if="error" class="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {{ error }}
                </div>

                <MnemonicInput @submit="handleImport" />
            </div>
        </div>
    </div>
</template>
