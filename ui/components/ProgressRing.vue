<script setup lang="ts">
import { computed } from 'vue';
const props = withDefaults(defineProps<{
  value: number;        // 0..1
  size?: number;
  stroke?: number;
  color?: string;       // CSS color; defaults to --text
  track?: string;
}>(), { size: 36, stroke: 3 });

const r = computed(() => props.size / 2 - props.stroke);
const circ = computed(() => 2 * Math.PI * r.value);
const offset = computed(() => circ.value * (1 - Math.max(0, Math.min(1, props.value))));
</script>

<template>
  <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" class="ring">
    <circle :cx="size/2" :cy="size/2" :r="r" fill="none"
            :stroke="track ?? 'var(--surface-3)'" :stroke-width="stroke" />
    <circle :cx="size/2" :cy="size/2" :r="r" fill="none"
            :stroke="color ?? 'var(--text)'" :stroke-width="stroke" stroke-linecap="round"
            :transform="`rotate(-90 ${size/2} ${size/2})`"
            :stroke-dasharray="circ" :stroke-dashoffset="offset" />
  </svg>
</template>

<style scoped>
.ring circle { transition: stroke-dashoffset var(--dur-2) linear, stroke var(--dur-2); }
</style>
