import { ref } from 'vue';
import { Address, toNano, internal, beginCell } from '@ton/core';
import { mnemonicToPrivateKey } from '@ton/crypto';
import { WalletContractV4 } from '@ton/ton';
import tonClient from '@/services/tonClient';
import { getWallet } from '@/services/storage';

export function useSend() {
    const sending = ref(false);
    const error = ref('');
    const success = ref(false);

    async function sendTransaction(to: string, amount: string, comment?: string): Promise<boolean> {
        const wallet = getWallet();
        if (!wallet) {
            error.value = 'Кошелёк не найден';
            return false;
        }

        sending.value = true;
        error.value = '';
        success.value = false;

        try {
            const keyPair = await mnemonicToPrivateKey(wallet.mnemonic);
            const walletContract = WalletContractV4.create({
                workchain: 0,
                publicKey: keyPair.publicKey,
            });

            const contract = tonClient.open(walletContract);
            const seqno = await contract.getSeqno();

            let body = undefined;
            if (comment) {
                body = beginCell()
                    .storeUint(0, 32)
                    .storeStringTail(comment)
                    .endCell();
            }

            await contract.sendTransfer({
                secretKey: keyPair.secretKey,
                seqno,
                messages: [
                    internal({
                        to: Address.parse(to),
                        value: toNano(amount),
                        body,
                        bounce: false,
                    }),
                ],
            });

            success.value = true;
            return true;
        } catch (e: any) {
            error.value = e.message?.includes('timeout') || e.message?.includes('fetch')
                ? 'Ошибка сети. Попробуйте позже.'
                : `Ошибка отправки: ${e.message}`;
            return false;
        } finally {
            sending.value = false;
        }
    }

    function reset() {
        error.value = '';
        success.value = false;
    }

    return { sending, error, success, sendTransaction, reset };
}
