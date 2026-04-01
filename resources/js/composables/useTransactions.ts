import { ref } from 'vue';
import { Address, fromNano } from '@ton/core';
import tonClient from '@/services/tonClient';
import type { TransactionDisplay } from '@/types';

export function useTransactions(address: string) {
    const transactions = ref<TransactionDisplay[]>([]);
    const loading = ref(true);
    const error = ref('');

    async function fetchTransactions() {
        if (!address) return;
        try {
            const addr = Address.parse(address);
            const raw = await tonClient.getTransactions(addr, { limit: 20 });

            transactions.value = raw.map((tx) => {
                const inMsg = tx.inMessage;
                const outMsgs = tx.outMessages;

                let direction: 'in' | 'out' = 'in';
                let amount = '0';
                let counterparty = '';
                let comment: string | undefined;

                if (outMsgs.size > 0) {
                    direction = 'out';
                    const firstOut = outMsgs.values().next().value;
                    if (firstOut?.info.type === 'internal') {
                        amount = fromNano(firstOut.info.value.coins);
                        counterparty = firstOut.info.dest?.toString({ testOnly: true, bounceable: false }) ?? '';
                    }
                    if (firstOut?.body) {
                        try {
                            const slice = firstOut.body.beginParse();
                            if (slice.remainingBits >= 32) {
                                const op = slice.loadUint(32);
                                if (op === 0 && slice.remainingBits > 0) {
                                    comment = slice.loadStringTail();
                                }
                            }
                        } catch {}
                    }
                } else if (inMsg?.info.type === 'internal') {
                    direction = 'in';
                    amount = fromNano(inMsg.info.value.coins);
                    counterparty = inMsg.info.src?.toString({ testOnly: true, bounceable: false }) ?? '';
                    if (inMsg.body) {
                        try {
                            const slice = inMsg.body.beginParse();
                            if (slice.remainingBits >= 32) {
                                const op = slice.loadUint(32);
                                if (op === 0 && slice.remainingBits > 0) {
                                    comment = slice.loadStringTail();
                                }
                            }
                        } catch {}
                    }
                }

                const amountNum = parseFloat(amount);

                return {
                    hash: tx.hash().toString('hex'),
                    timestamp: tx.now,
                    direction,
                    amount,
                    address: counterparty,
                    isMicroTransaction: direction === 'in' && amountNum > 0 && amountNum < 0.01,
                    comment,
                } satisfies TransactionDisplay;
            });

            error.value = '';
        } catch (e: any) {
            error.value = 'Не удалось загрузить транзакции';
        } finally {
            loading.value = false;
        }
    }

    return { transactions, loading, error, fetchTransactions };
}
