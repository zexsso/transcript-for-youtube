<script setup lang="ts">
withDefaults(defineProps<{
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  as?: string;
}>(), { padding: 'md' });
</script>

<template>
  <component :is="as ?? 'div'" class="card" :class="[`p-${padding}`, { interactive }]">
    <slot />
  </component>
</template>

<style scoped>
.card {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-sm);
}
.p-none { padding: 0; }
.p-sm { padding: 12px; }
.p-md { padding: 16px; }
.p-lg { padding: 20px; }
.interactive { cursor: pointer; transition: border-color var(--dur-1), background var(--dur-1), transform var(--dur-1) var(--ease); }
.interactive:hover { border-color: var(--border-strong); }
.interactive:active { transform: scale(0.995); }
</style>
