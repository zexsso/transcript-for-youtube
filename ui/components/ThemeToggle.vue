<script setup lang="ts">
import { useTheme } from '../theme';
const { pref, toggleTheme } = useTheme();
const labels = { light: 'Light', dark: 'Dark' } as const;
</script>

<template>
  <button type="button" class="tt" :title="`Theme: ${labels[pref]}`" :aria-label="`Theme: ${labels[pref]}`" @click="toggleTheme()">
    <!-- light -->
    <svg v-if="pref === 'light'" width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/>
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"
            stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
    <!-- dark -->
    <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>
  </button>
</template>

<style scoped>
.tt {
  display: inline-flex; align-items: center; justify-content: center;
  width: 34px; height: 34px; border-radius: var(--r-full);
  border: 1px solid var(--border); background: transparent; color: var(--text-2); cursor: pointer;
  transition: background var(--dur-1), color var(--dur-1), border-color var(--dur-1);
}
.tt:hover { background: var(--surface-2); color: var(--text); border-color: var(--border-strong); }
.tt:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
</style>
