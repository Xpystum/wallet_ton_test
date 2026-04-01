<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';

const page = usePage();
const currentComponent = computed(() => page.component);

const links = [
    { name: 'Dashboard', href: '/dashboard', component: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { name: 'Send', href: '/send', component: 'Send', icon: 'M12 19V5m0 0l-7 7m7-7l7 7' },
    { name: 'Receive', href: '/receive', component: 'Receive', icon: 'M12 5v14m0 0l7-7m-7 7l-7-7' },
];
</script>

<template>
    <nav class="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40">
        <div class="mx-auto flex max-w-lg items-center justify-center gap-0 px-4">
            <Link
                v-for="link in links"
                :key="link.href"
                :href="link.href"
                :class="[
                    'flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-all duration-200 cursor-pointer relative',
                    currentComponent === link.component
                        ? 'text-amber-400'
                        : 'text-slate-400 hover:text-slate-200',
                ]"
            >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" :d="link.icon" />
                </svg>
                {{ link.name }}
                <span
                    v-if="currentComponent === link.component"
                    class="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-amber-400"
                />
            </Link>
        </div>
    </nav>
</template>
