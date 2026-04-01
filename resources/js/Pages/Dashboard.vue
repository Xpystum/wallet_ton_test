<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { router } from '@inertiajs/vue3';
import { useWallet } from '@/composables/useWallet';
import { useBalance } from '@/composables/useBalance';
import { useTransactions } from '@/composables/useTransactions';
import { useAddressBook } from '@/composables/useAddressBook';
import NavBar from '@/Components/NavBar.vue';
import AddressDisplay from '@/Components/AddressDisplay.vue';
import TransactionList from '@/Components/TransactionList.vue';
import SearchBar from '@/Components/SearchBar.vue';

const { hasWallet, address } = useWallet();

if (!hasWallet.value) {
    router.visit('/');
}

const { balance, loading: balanceLoading, error: balanceError } = useBalance(address.value);
const { transactions, loading: txLoading, error: txError, fetchTransactions } = useTransactions(address.value);
const { getLabel } = useAddressBook();

onMounted(() => {
    fetchTransactions();
});

const searchQuery = ref('');

const enrichedTransactions = computed(() =>
    transactions.value.map((tx) => ({
        ...tx,
        addressLabel: getLabel(tx.address) ?? tx.addressLabel,
    }))
);

const filteredTransactions = computed(() => {
    const list = enrichedTransactions.value;
    if (!searchQuery.value) return list;
    const q = searchQuery.value.toLowerCase();
    return list.filter((tx) =>
        tx.address.toLowerCase().includes(q) ||
        tx.amount.includes(q) ||
        (tx.comment && tx.comment.toLowerCase().includes(q)) ||
        (tx.addressLabel && tx.addressLabel.toLowerCase().includes(q))
    );
});
</script>

<template>
    <div class="min-h-dvh bg-slate-950">
        <NavBar />

        <div class="mx-auto max-w-lg px-4 py-6">
            <!-- Balance Card -->
            <div class="mb-6 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/50 p-6">
                <!-- Address -->
                <div class="mb-4 text-center">
                    <p class="mb-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">Ваш адрес</p>
                    <AddressDisplay :address="address" :full="true" />
                </div>

                <!-- Balance -->
                <div class="text-center">
                    <div v-if="balanceLoading" class="mx-auto h-10 w-40 animate-pulse rounded-lg bg-slate-800"></div>
                    <div v-else-if="balanceError" class="text-sm text-red-400">{{ balanceError }}</div>
                    <div v-else>
                        <span class="font-[family-name:var(--font-heading)] text-4xl font-bold tabular-nums text-slate-100">{{ balance }}</span>
                        <span class="ml-2 text-lg font-medium text-slate-500">TON</span>
                    </div>
                </div>
            </div>

            <!-- Search -->
            <div class="mb-4">
                <SearchBar @search="(q) => searchQuery = q" />
            </div>

            <!-- Transactions -->
            <div>
                <h2 class="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">Транзакции</h2>
                <div v-if="txLoading" class="space-y-2">
                    <div v-for="i in 3" :key="i" class="h-[62px] animate-pulse rounded-xl bg-slate-900/50 border border-slate-800"></div>
                </div>
                <div v-else-if="txError" class="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">{{ txError }}</div>
                <div v-else-if="searchQuery && filteredTransactions.length === 0" class="py-12 text-center text-sm text-slate-500">
                    Ничего не найдено
                </div>
                <TransactionList v-else :transactions="filteredTransactions" />
            </div>
        </div>
    </div>
</template>
