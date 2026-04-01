import type { StoredWallet, Contact } from '@/types';

const KEYS = {
    wallet: 'ton_wallet',
    contacts: 'ton_contacts',
} as const;

export function getWallet(): StoredWallet | null {
    const data = localStorage.getItem(KEYS.wallet);
    return data ? JSON.parse(data) : null;
}

export function saveWallet(wallet: StoredWallet): void {
    localStorage.setItem(KEYS.wallet, JSON.stringify(wallet));
}

export function removeWallet(): void {
    localStorage.removeItem(KEYS.wallet);
}

export function getContacts(): Contact[] {
    const data = localStorage.getItem(KEYS.contacts);
    return data ? JSON.parse(data) : [];
}

export function saveContacts(contacts: Contact[]): void {
    localStorage.setItem(KEYS.contacts, JSON.stringify(contacts));
}
