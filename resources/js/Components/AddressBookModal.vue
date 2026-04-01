<script setup lang="ts">
import { ref } from 'vue';
import { useAddressBook } from '@/composables/useAddressBook';

defineEmits<{
    close: [];
}>();

const { contacts, addContact, removeContact } = useAddressBook();

const newAddress = ref('');
const newLabel = ref('');

function handleAdd() {
    if (newAddress.value.trim() && newLabel.value.trim()) {
        addContact(newAddress.value.trim(), newLabel.value.trim());
        newAddress.value = '';
        newLabel.value = '';
    }
}
</script>

<template>
    <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm" @click.self="$emit('close')">
        <div class="mx-4 w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl mb-4 sm:mb-0">
            <div class="mb-5 flex items-center justify-between">
                <h3 class="font-[family-name:var(--font-heading)] text-lg font-semibold text-slate-100">Адресная книга</h3>
                <button class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 cursor-pointer" @click="$emit('close')">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <!-- Add contact form -->
            <div class="mb-5 space-y-2">
                <input
                    v-model="newLabel"
                    type="text"
                    placeholder="Имя контакта"
                    class="w-full rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none transition-colors duration-200"
                />
                <input
                    v-model="newAddress"
                    type="text"
                    placeholder="TON адрес"
                    class="w-full rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-2.5 text-sm font-mono text-slate-100 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none transition-colors duration-200"
                />
                <button
                    class="w-full rounded-xl bg-amber-500 px-3 py-2.5 text-sm font-semibold text-slate-900 transition-all duration-200 hover:bg-amber-400 active:scale-[0.98] cursor-pointer"
                    @click="handleAdd"
                >
                    Добавить
                </button>
            </div>

            <!-- Contact list -->
            <div class="max-h-64 space-y-2 overflow-y-auto">
                <div v-if="contacts.length === 0" class="py-8 text-center text-sm text-slate-500">
                    Нет контактов
                </div>
                <div
                    v-for="contact in contacts"
                    :key="contact.address"
                    class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/30 px-4 py-3"
                >
                    <div>
                        <div class="text-sm font-medium text-slate-200">{{ contact.label }}</div>
                        <div class="mt-0.5 text-xs font-mono text-slate-500">{{ contact.address.slice(0, 8) }}...{{ contact.address.slice(-4) }}</div>
                    </div>
                    <button
                        class="text-xs text-red-400 transition-colors hover:text-red-300 cursor-pointer"
                        @click="removeContact(contact.address)"
                    >
                        Удалить
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>
