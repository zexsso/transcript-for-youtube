<script setup lang="ts">
withDefaults(defineProps<{
  tone?: 'neutral' | 'accent' | 'ok' | 'warn' | 'err';
  dot?: boolean;
}>(), { tone: 'neutral' });
</script>

<template>
  <span class="badge" :class="`t-${tone}`">
    <span v-if="dot" class="dot" />
    <slot />
  </span>
</template>

<style scoped>
.badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 3px 9px; border-radius: var(--r-full);
  font-size: 11.5px; font-weight: 600; letter-spacing: -0.01em;
  border: 1px solid transparent; white-space: nowrap;
}
.dot { width: 6px; height: 6px; border-radius: var(--r-full); background: currentColor; }
.t-neutral { background: var(--surface-2); color: var(--text-2); border-color: var(--border); }
.t-accent  { background: var(--accent-bg); color: var(--accent); border-color: transparent; }
.t-ok   { background: var(--ok-bg);   color: var(--ok);   border-color: var(--ok-border); }
.t-warn { background: var(--warn-bg); color: var(--warn); border-color: var(--warn-border); }
.t-err  { background: var(--err-bg);  color: var(--err);  border-color: var(--err-border); }
</style>
