<script setup lang="ts">
defineProps<{ active?: boolean }>();
</script>

<template>
  <button type="button" class="chip" :class="{ active }">
    <slot name="lead" />
    <slot />
  </button>
</template>

<style scoped>
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  background: transparent; border: 1px solid var(--border);
  border-radius: var(--r-full); padding: 6px 13px;
  font-size: 12.5px; font-weight: 500; letter-spacing: -0.01em;
  color: var(--text-2); cursor: pointer; white-space: nowrap;
  transition: background var(--dur-1), color var(--dur-1), border-color var(--dur-1);
}
.chip:hover { color: var(--text); border-color: var(--border-strong); }
.chip:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.chip.active { background: var(--text); color: var(--bg); border-color: var(--text); }
</style>
