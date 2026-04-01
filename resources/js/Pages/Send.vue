<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { router } from '@inertiajs/vue3';
import { Address } from '@ton/core';
import { useWallet } from '@/composables/useWallet';
import { useBalance } from '@/composables/useBalance';
import { useSend } from '@/composables/useSend';
import { useTransactions } from '@/composables/useTransactions';
import { useAddressBook } from '@/composables/useAddressBook';
import { useAntiPoison } from '@/composables/useAntiPoison';
import type { PoisonAnalysis } from '@/types';
import NavBar from '@/Components/NavBar.vue';
import AddressDisplay from '@/Components/AddressDisplay.vue';
import WarningBanner from '@/Components/WarningBanner.vue';
import SendConfirmModal from '@/Components/SendConfirmModal.vue';
import AddressBookModal from '@/Components/AddressBookModal.vue';

const { hasWallet, address: myAddress } = useWallet();

if (!hasWallet.value) {
    router.visit('/');
}

const { balance } = useBalance(myAddress.value);
const { sending, error: sendError, success, sendTransaction, reset } = useSend();
const { transactions, fetchTransactions } = useTransactions(myAddress.value);
const { contacts, getLabel } = useAddressBook();
const { analyze } = useAntiPoison();

onMounted(() => {
    fetchTransactions();
});

const toAddress = ref('');
const amount = ref('');
const comment = ref('');
const showConfirmModal = ref(false);
const showAddressBook = ref(false);
const currentAnalysis = ref<PoisonAnalysis | null>(null);

const addressError = computed(() => {
    if (!toAddress.value) return '';
    try {
        Address.parseFriendly(toAddress.value);
        if (toAddress.value === myAddress.value) return 'Вы отправляете на свой собственный адрес';
        return '';
    } catch {
        return 'Невалидный TON-адрес';
    }
});

const amountError = computed(() => {
    if (!amount.value) return '';
    const num = parseFloat(amount.value);
    if (isNaN(num) || num <= 0) return 'Сумма должна быть больше 0';
    const maxAmount = parseFloat(balance.value) - 0.05;
    if (num > maxAmount) return 'Недостаточно средств (с учётом комиссии ~0.05 TON)';
    return '';
});

const isValidAddress = computed(() => {
    if (!toAddress.value) return false;
    try {
        Address.parseFriendly(toAddress.value);
        return true;
    } catch {
        return false;
    }
});

const contactLabel = computed(() => {
    if (!isValidAddress.value) return '';
    return getLabel(toAddress.value) ?? '';
});

const addressWarnings = computed(() => {
    if (!isValidAddress.value || addressError.value) return null;
    return analyze(
        toAddress.value,
        transactions.value,
        contacts.value.map((c) => c.address),
    );
});

const canSend = computed(() =>
    toAddress.value &&
    amount.value &&
    !addressError.value &&
    !amountError.value &&
    !sending.value
);

function handleSendClick() {
    if (!canSend.value) return;
    currentAnalysis.value = analyze(
        toAddress.value,
        transactions.value,
        contacts.value.map((c) => c.address),
    );
    showConfirmModal.value = true;
}

async function handleConfirm() {
    showConfirmModal.value = false;
    const ok = await sendTransaction(toAddress.value, amount.value, comment.value || undefined);
    if (ok) {
        toAddress.value = '';
        amount.value = '';
        comment.value = '';
    }
}
</script>

<template>
    <div class="min-h-dvh bg-slate-950">
        <NavBar />

        <div class="mx-auto max-w-lg px-4 py-6">
            <div class="mb-6 flex items-center justify-between">
                <h2 class="font-[family-name:var(--font-heading)] text-lg font-semibold text-slate-100">Отправить TON</h2>
                <button
                    class="flex items-center gap-1.5 text-sm text-amber-400 transition-colors hover:text-amber-300 cursor-pointer"
                    @click="showAddressBook = true"
                >
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                    </svg>
                    Контакты
                </button>
            </div>

            <!-- Success message -->
            <div v-if="success" class="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-center text-sm text-emerald-300">
                Транзакция отправлена!
                <button class="mt-2 block w-full text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer" @click="reset">Отправить ещё</button>
            </div>

            <!-- Form -->
            <div class="space-y-4">
                <!-- Balance -->
                <div class="text-center text-sm text-slate-500">
                    Баланс: <span class="font-semibold tabular-nums text-slate-200">{{ balance }} TON</span>
                </div>

                <!-- Address input -->
                <div>
                    <label class="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-500">Адрес получателя</label>
                    <input
                        v-model="toAddress"
                        type="text"
                        placeholder="UQ..."
                        class="w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-sm font-mono text-slate-100 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-colors duration-200"
                    />
                    <p v-if="addressError" class="mt-1.5 text-xs text-red-400">{{ addressError }}</p>
                    <div v-else-if="isValidAddress" class="mt-1.5 flex items-center gap-2">
                        <AddressDisplay :address="toAddress" />
                        <span v-if="contactLabel" class="text-xs text-slate-500">({{ contactLabel }})</span>
                    </div>
                </div>

                <!-- Address warnings (inline) -->
                <div v-if="addressWarnings && addressWarnings.warnings.length > 0">
                    <WarningBanner :warnings="addressWarnings.warnings" />
                </div>

                <!-- Amount input -->
                <div>
                    <label class="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-500">Сумма (TON)</label>
                    <input
                        v-model="amount"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        class="w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-colors duration-200"
                    />
                    <p v-if="amountError" class="mt-1.5 text-xs text-red-400">{{ amountError }}</p>
                </div>

                <!-- Comment input -->
                <div>
                    <label class="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-500">Комментарий (необязательно)</label>
                    <input
                        v-model="comment"
                        type="text"
                        placeholder="Комментарий к переводу"
                        class="w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/30 transition-colors duration-200"
                    />
                </div>

                <!-- Error -->
                <div v-if="sendError" class="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {{ sendError }}
                </div>

                <!-- Send button -->
                <button
                    :disabled="!canSend"
                    class="w-full rounded-xl bg-amber-500 px-4 py-3.5 text-sm font-semibold text-slate-900 transition-all duration-200 hover:bg-amber-400 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-amber-500"
                    @click="handleSendClick"
                >
                    {{ sending ? 'Отправка...' : 'Отправить' }}
                </button>
            </div>
        </div>

        <!-- Confirm Modal -->
        <SendConfirmModal
            v-if="showConfirmModal && currentAnalysis"
            :address="toAddress"
            :amount="amount"
            :analysis="currentAnalysis"
            @confirm="handleConfirm"
            @cancel="showConfirmModal = false"
        />

        <!-- Address Book Modal -->
        <AddressBookModal
            v-if="showAddressBook"
            @close="showAddressBook = false"
        />
    </div>
</template>
