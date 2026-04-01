import { ref, computed } from 'vue';
import { mnemonicNew, mnemonicValidate, mnemonicToPrivateKey } from '@ton/crypto';
import { WalletContractV4 } from '@ton/ton';
import { getWallet, saveWallet, removeWallet } from '@/services/storage';
import type { StoredWallet } from '@/types';

const wallet = ref<StoredWallet | null>(getWallet());

export function useWallet() {
    const hasWallet = computed(() => wallet.value !== null);
    const address = computed(() => wallet.value?.address ?? '');

    async function createWallet(): Promise<string[]> {
        const mnemonic = await mnemonicNew(24);
        await importFromMnemonic(mnemonic);
        return mnemonic;
    }

    async function importWallet(mnemonic: string[]): Promise<boolean> {
        const isValid = await mnemonicValidate(mnemonic);
        if (!isValid) return false;
        await importFromMnemonic(mnemonic);
        return true;
    }

    async function importFromMnemonic(mnemonic: string[]): Promise<void> {
        const keyPair = await mnemonicToPrivateKey(mnemonic);
        const walletContract = WalletContractV4.create({
            workchain: 0,
            publicKey: keyPair.publicKey,
        });

        const stored: StoredWallet = {
            mnemonic,
            address: walletContract.address.toString({ testOnly: true, bounceable: false }),
            publicKey: Buffer.from(keyPair.publicKey).toString('hex'),
        };

        saveWallet(stored);
        wallet.value = stored;
    }

    function logout(): void {
        removeWallet();
        wallet.value = null;
    }

    function getSecretKey(): Promise<Buffer> | null {
        if (!wallet.value) return null;
        return mnemonicToPrivateKey(wallet.value.mnemonic).then((kp) => Buffer.from(kp.secretKey));
    }

    return {
        wallet,
        hasWallet,
        address,
        createWallet,
        importWallet,
        logout,
        getSecretKey,
    };
}
