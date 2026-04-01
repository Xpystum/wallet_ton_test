<script setup lang="ts">
import { computed } from 'vue';
import QrcodeVue from 'qrcode.vue';

const props = defineProps<{
    address: string;
}>();

const value = computed(() => `ton://transfer/${props.address}`);
</script>

<template>
    <div class="flex justify-center">
        <QrcodeVue :value="value" :size="200" level="M" />
    </div>
</template>
