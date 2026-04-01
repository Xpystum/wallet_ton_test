<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import type { PoisonAnalysis } from '@/types';
import AddressDisplay from '@/Components/AddressDisplay.vue';
import WarningBanner from '@/Components/WarningBanner.vue';

const props = defineProps<{
    address: string;
    amount: string;
    analysis: PoisonAnalysis;
}>();

const emit = defineEmits<{
    confirm: [];
    cancel: [];
}>();

const cooldown = ref(0);
let timer: ReturnType<typeof setInterval> | null = null;

const isDanger = computed(() => props.analysis.riskLevel === 'high');
const canConfirm = computed(() => cooldown.value <= 0);

const bannerClass = computed(() => {
    switch (props.analysis.riskLevel) {
        case 'none': return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300';
        case 'low': return 'border-blue-500/20 bg-blue-500/10 text-blue-300';
        case 'medium': return 'border-amber-500/20 bg-amber-500/10 text-amber-300';
        case 'high': return 'border-red-500/20 bg-red-500/10 text-red-300';
    }
});

const bannerText = computed(() => {
    switch (props.analysis.riskLevel) {
        case 'none': return 'Известный адрес';
        case 'low': return 'Проверьте адрес';
        case 'medium': return 'Внимание: обнаружены подозрительные совпадения';
        case 'high': return 'Высокий риск! Возможна подмена адреса';
    }
});

onMounted(() => {
    if (isDanger.value) {
        cooldown.value = 5;
        timer = setInterval(() => {
            cooldown.value--;
            if (cooldown.value <= 0 && timer) {
                clearInterval(timer);
            }
        }, 1000);
    }
});
</script>

<template>
    <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm" @click.self="$emit('cancel')">
        <div class="mx-4 w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl mb-4 sm:mb-0">
            <h3 class="mb-4 font-[family-name:var(--font-heading)] text-lg font-semibold text-slate-100">Подтверждение отправки</h3>

            <!-- Risk banner -->
            <div :class="['mb-5 rounded-xl border p-3 text-sm font-medium', bannerClass]">
                {{ bannerText }}
            </div>

            <!-- Details -->
            <div class="mb-5 space-y-4 rounded-xl border border-slate-800 bg-slate-800/30 p-4">
                <div>
                    <span class="text-xs font-medium uppercase tracking-wider text-slate-500">Получатель</span>
                    <div class="mt-1.5">
                        <AddressDisplay :address="address" :full="true" />
                    </div>
                </div>
                <div class="border-t border-slate-800 pt-3">
                    <span class="text-xs font-medium uppercase tracking-wider text-slate-500">Сумма</span>
                    <div class="mt-1 font-[family-name:var(--font-heading)] text-xl font-bold tabular-nums text-slate-100">{{ amount }} <span class="text-sm text-slate-400">TON</span></div>
                </div>
            </div>

            <!-- Warnings -->
            <div v-if="analysis.warnings.length > 0" class="mb-5">
                <WarningBanner :warnings="analysis.warnings" />
            </div>

            <!-- Actions -->
            <div class="flex gap-3">
                <button
                    class="flex-1 rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-sm font-semibold text-slate-300 transition-all duration-200 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
                    @click="$emit('cancel')"
                >
                    Отмена
                </button>
                <button
                    :disabled="!canConfirm"
                    :class="[
                        'flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 cursor-pointer active:scale-[0.98]',
                        isDanger
                            ? 'bg-red-500 text-white hover:bg-red-400 disabled:bg-red-500/30 disabled:text-red-300/50'
                            : 'bg-amber-500 text-slate-900 hover:bg-amber-400 disabled:bg-amber-500/30 disabled:text-amber-300/50',
                    ]"
                    @click="$emit('confirm')"
                >
                    {{ cooldown > 0 ? `Подтвердить (${cooldown})` : 'Подтвердить' }}
                </button>
            </div>
        </div>
    </div>
</template>
