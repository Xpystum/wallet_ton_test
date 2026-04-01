import { ref } from 'vue';
import { getContacts, saveContacts } from '@/services/storage';
import type { Contact } from '@/types';

const contacts = ref<Contact[]>(getContacts());

export function useAddressBook() {
    function addContact(address: string, label: string): void {
        const existing = contacts.value.find((c) => c.address === address);
        if (existing) {
            existing.label = label;
        } else {
            contacts.value.push({ address, label, addedAt: Date.now() });
        }
        saveContacts(contacts.value);
    }

    function removeContact(address: string): void {
        contacts.value = contacts.value.filter((c) => c.address !== address);
        saveContacts(contacts.value);
    }

    function getLabel(address: string): string | undefined {
        return contacts.value.find((c) => c.address === address)?.label;
    }

    return { contacts, addContact, removeContact, getLabel };
}
