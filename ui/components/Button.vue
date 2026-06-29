<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'solid' | 'outline' | 'ghost' | 'soft' | 'danger';
  size?: 'sm' | 'md';
  block?: boolean;
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit';
}>(), { variant: 'solid', size: 'md', type: 'button' });
</script>

<template>
  <button
    :type="type"
    class="btn"
    :class="[`v-${variant}`, `s-${size}`, { block, loading }]"
    :disabled="disabled || loading"
  >
    <span v-if="loading" class="spin" />
    <span v-else-if="$slots.lead" class="ic"><slot name="lead" /></span>
    <span class="lbl"><slot /></span>
    <span v-if="$slots.trail" class="ic"><slot name="trail" /></span>
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  border: 1px solid transparent; border-radius: var(--r-md);
  font-family: var(--font-sans); font-weight: 600; letter-spacing: -0.01em;
  cursor: pointer; white-space: nowrap; user-select: none;
  transition: background var(--dur-1) var(--ease-in-out), border-color var(--dur-1),
              color var(--dur-1), transform var(--dur-1) var(--ease), opacity var(--dur-1);
}
.btn.block { width: 100%; }
.btn:active:not(:disabled) { transform: scale(0.98); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }

.s-md { padding: 11px 16px; font-size: 14px; }
.s-sm { padding: 7px 12px; font-size: 12.5px; border-radius: var(--r-sm); }

.v-solid   { background: var(--solid); color: var(--solid-fg); box-shadow: var(--shadow-sm); }
.v-solid:hover:not(:disabled) { background: var(--solid-hover); }

.v-outline { background: transparent; color: var(--text); border-color: var(--border-strong); }
.v-outline:hover:not(:disabled) { background: var(--surface-2); }

.v-ghost   { background: transparent; color: var(--text-2); }
.v-ghost:hover:not(:disabled) { background: var(--surface-2); color: var(--text); }

.v-soft    { background: var(--accent-bg); color: var(--accent); }
.v-soft:hover:not(:disabled) { background: var(--accent-bg); filter: brightness(1.08); }

.v-danger  { background: var(--err-bg); color: var(--err); border-color: var(--err-border); }
.v-danger:hover:not(:disabled) { background: var(--err-bg); filter: brightness(1.05); }

.ic { display: inline-flex; align-items: center; }
.lbl { display: inline-flex; align-items: center; }
.lbl:empty { display: none; }
.spin {
  width: 15px; height: 15px; border-radius: var(--r-full);
  border: 2px solid currentColor; border-top-color: transparent;
  opacity: 0.9; animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
