<script setup lang="ts">
defineProps<{ title?: string; hint?: string }>();
</script>

<template>
  <div class="empty">
    <div v-if="$slots.icon" class="icon"><slot name="icon" /></div>
    <p v-if="title" class="t">{{ title }}</p>
    <p v-if="hint" class="h">{{ hint }}</p>
    <div v-if="$slots.action" class="act"><slot name="action" /></div>
  </div>
</template>

<style scoped>
.empty { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 40px 24px; }
.icon { display: flex; align-items: center; justify-content: center; width: 52px; height: 52px; margin-bottom: 4px;
  border-radius: var(--r-lg); background: var(--surface-2); border: 1px solid var(--border); color: var(--text-3); }
.t { margin: 0; font-size: 14px; font-weight: 600; color: var(--text); }
.h { margin: 0; font-size: 13px; color: var(--text-3); max-width: 260px; line-height: 1.5; }
.act { margin-top: 10px; }
</style>
