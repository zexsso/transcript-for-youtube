<script setup lang="ts">
withDefaults(defineProps<{
  title?: string;
  subtitle?: string;
  as?: string;
  chevron?: boolean;
}>(), { chevron: false });
</script>

<template>
  <component :is="as ?? 'button'" class="row" :type="(as ?? 'button') === 'button' ? 'button' : undefined">
    <span v-if="$slots.lead" class="lead"><slot name="lead" /></span>
    <span class="meta">
      <slot>
        <span class="t">{{ title }}</span>
        <span v-if="subtitle" class="s">{{ subtitle }}</span>
      </slot>
    </span>
    <span v-if="$slots.trail" class="trail"><slot name="trail" /></span>
    <svg v-else-if="chevron" class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  </component>
</template>

<style scoped>
.row {
  display: flex; align-items: center; gap: 12px; width: 100%; text-align: left;
  background: var(--surface); border: 1px solid var(--border);
  border-radius: var(--r-md); padding: 10px 12px; cursor: pointer; color: var(--text);
  transition: background var(--dur-1), border-color var(--dur-1), transform var(--dur-1) var(--ease);
}
.row:hover { background: var(--surface-2); border-color: var(--border-strong); }
.row:active { transform: scale(0.995); }
.row:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.lead { display: inline-flex; flex-shrink: 0; }
.meta { display: flex; flex-direction: column; min-width: 0; flex: 1; gap: 1px; }
.t { font-size: 14px; font-weight: 500; letter-spacing: -0.01em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.s { font-size: 12px; color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.trail { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
.chev { color: var(--text-3); flex-shrink: 0; }
</style>
