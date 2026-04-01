<script setup lang="ts">
import { ref } from 'vue';
import { router } from '@inertiajs/vue3';
import { useWallet } from '@/composables/useWallet';
import NavBar from '@/Components/NavBar.vue';
import AddressDisplay from '@/Components/AddressDisplay.vue';
import QrCode from '@/Components/QrCode.vue';

const { hasWallet, address } = useWallet();

if (!hasWallet.value) {
    router.visit('/');
}

const copied = ref(false);

async function copyAddress() {
    try {
        await navigator.clipboard.writeText(address.value);
        copied.value = true;
        setTimeout(() => { copied.value = false; }, 2000);
    } catch {
        alert('Не удалось скопировать. Скопируйте адрес вручную.');
    }
}
</script>

<template>
    <div class="min-h-dvh bg-slate-950">
        <NavBar />

        <div class="mx-auto max-w-lg px-4 py-6">
            <h2 class="mb-6 text-center font-[family-name:var(--font-heading)] text-lg font-semibold text-slate-100">Получить TON</h2>

            <!-- QR Code -->
            <div class="mb-6 flex justify-center">
                <div class="rounded-2xl border border-slate-800 bg-white p-4">
                    <QrCode :address="address" />
                </div>
            </div>

            <!-- Address -->
            <div class="mb-5 text-center">
                <p class="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Ваш адрес</p>
                <div class="break-all rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                    <AddressDisplay :address="address" :full="true" />
                </div>
            </div>

            <!-- Copy button -->
            <button
                :class="[
                    'w-full rounded-xl px-4 py-3.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer',
                    copied
                        ? 'bg-emerald-500 text-white'
                        : 'bg-amber-500 text-slate-900 hover:bg-amber-400',
                ]"
                @click="copyAddress"
            >
                <span class="flex items-center justify-center gap-2">
                    <svg v-if="copied" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                    </svg>
                    {{ copied ? 'Скопировано!' : 'Копировать адрес' }}
                </span>
            </button>
        </div>
    </div>
</template>
