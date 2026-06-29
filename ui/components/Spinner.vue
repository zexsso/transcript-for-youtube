<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 18 });
</script>

<template>
  <span class="spinner" :style="{ width: size + 'px', height: size + 'px' }" />
</template>

<style scoped>
.spinner {
  display: inline-block; border-radius: var(--r-full);
  border: 2px solid var(--border-strong); border-top-color: var(--text);
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
