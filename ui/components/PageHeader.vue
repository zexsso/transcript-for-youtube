<script setup lang="ts">
defineProps<{
  title: string;
  eyebrow?: string;
  large?: boolean;
  back?: boolean;
}>();
defineEmits<{ (e: 'back'): void }>();
</script>

<template>
  <header class="ph">
    <div class="top">
      <button v-if="back" type="button" class="back" aria-label="Back" @click="$emit('back')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <div class="titles">
        <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
        <h1 :class="large ? 'title-lg' : 'title'">{{ title }}</h1>
      </div>
      <div class="actions"><slot name="actions" /></div>
    </div>
    <slot />
  </header>
</template>

<style scoped>
.ph { display: flex; flex-direction: column; gap: 12px; }
.top { display: flex; align-items: center; gap: 10px; }
.titles { flex: 1; min-width: 0; }
.eyebrow { margin: 0 0 2px; font-size: 12px; font-weight: 500; color: var(--text-3); letter-spacing: -0.01em; }
.actions { display: inline-flex; align-items: center; gap: 6px; }
.back {
  display: inline-flex; align-items: center; justify-content: center;
  width: 34px; height: 34px; border-radius: var(--r-full);
  border: 1px solid var(--border); background: transparent; color: var(--text-2); cursor: pointer;
  transition: background var(--dur-1), color var(--dur-1), border-color var(--dur-1);
  flex-shrink: 0;
}
.back:hover { background: var(--surface-2); color: var(--text); border-color: var(--border-strong); }
</style>
