<script setup lang="ts">
withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg';
  variant?: 'plain' | 'soft' | 'outline';
  active?: boolean;
  disabled?: boolean;
  label?: string;
}>(), { size: 'md', variant: 'plain' });
</script>

<template>
  <button
    type="button"
    class="ib"
    :class="[`s-${size}`, `v-${variant}`, { active }]"
    :disabled="disabled"
    :aria-label="label"
    :title="label"
  >
    <slot />
  </button>
</template>

<style scoped>
.ib {
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: var(--r-full); cursor: pointer; color: var(--text-2);
  background: transparent; border: 1px solid transparent;
  transition: background var(--dur-1), color var(--dur-1), border-color var(--dur-1), transform var(--dur-1) var(--ease);
}
.ib:active:not(:disabled) { transform: scale(0.92); }
.ib:disabled { opacity: 0.4; cursor: not-allowed; }
.ib:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.ib:hover:not(:disabled) { color: var(--text); background: var(--surface-2); }

.s-sm { width: 30px; height: 30px; }
.s-md { width: 36px; height: 36px; }
.s-lg { width: 42px; height: 42px; }

.v-soft { background: var(--surface-2); }
.v-outline { border-color: var(--border); }
.active { background: var(--text); color: var(--bg); }
.active:hover:not(:disabled) { background: var(--text); color: var(--bg); }
</style>
