<script setup lang="ts">
import { computed } from 'vue';
const props = withDefaults(defineProps<{ label: string; size?: number }>(), { size: 36 });

const letter = computed(() => (props.label?.[0] ?? '?').toUpperCase());
// stable, desaturated tint from label hash (no neon)
const hue = computed(() => {
  let h = 0;
  for (const c of props.label ?? '') h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((h % 360) + 360) % 360;
});
</script>

<template>
  <div class="avatar" :style="{
    width: size + 'px', height: size + 'px', fontSize: (size * 0.4) + 'px',
    '--h': hue,
  }">{{ letter }}</div>
</template>

<style scoped>
.avatar {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  border-radius: var(--r-md); font-weight: 600;
  background: hsl(var(--h) 22% 50% / 0.14);
  color: hsl(var(--h) 30% 42%);
  border: 1px solid hsl(var(--h) 25% 50% / 0.18);
}
:root[data-theme="dark"] .avatar { color: hsl(var(--h) 45% 72%); }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .avatar { color: hsl(var(--h) 45% 72%); }
}
</style>
