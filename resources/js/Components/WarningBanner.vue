<script setup lang="ts">
import type { Warning } from '@/types';

defineProps<{
    warnings: Warning[];
}>();

function severityClasses(severity: Warning['severity']) {
    switch (severity) {
        case 'info': return 'border-blue-500/20 bg-blue-500/10 text-blue-300';
        case 'warning': return 'border-amber-500/20 bg-amber-500/10 text-amber-300';
        case 'danger': return 'border-red-500/20 bg-red-500/10 text-red-300';
    }
}

function severityIcon(severity: Warning['severity']) {
    switch (severity) {
        case 'info': return 'M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z';
        case 'warning': return 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z';
        case 'danger': return 'M12 9v3.75m0 0v.008M12 9V5.625M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
    }
}
</script>

<template>
    <div class="space-y-2">
        <div
            v-for="(warning, index) in warnings"
            :key="index"
            :class="['flex items-start gap-2 rounded-xl border p-3 text-sm', severityClasses(warning.severity)]"
        >
            <svg class="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" :d="severityIcon(warning.severity)" />
            </svg>
            {{ warning.message }}
        </div>
    </div>
</template>
