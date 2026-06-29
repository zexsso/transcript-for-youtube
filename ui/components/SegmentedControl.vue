<script setup lang="ts" generic="T extends string | number | null">
defineProps<{
  modelValue: T;
  options: { value: T; label: string }[];
}>();
defineEmits<{ (e: 'update:modelValue', v: T): void }>();
</script>

<template>
  <div class="seg" role="tablist">
    <button
      v-for="o in options"
      :key="String(o.value)"
      type="button"
      role="tab"
      class="seg-btn"
      :class="{ on: o.value === modelValue }"
      :aria-selected="o.value === modelValue"
      @click="$emit('update:modelValue', o.value)"
    >{{ o.label }}</button>
  </div>
</template>

<style scoped>
.seg {
  display: inline-flex; gap: 2px; padding: 3px;
  background: var(--surface-2); border: 1px solid var(--border);
  border-radius: var(--r-md);
}
.seg-btn {
  flex: 1; border: none; background: transparent; cursor: pointer;
  padding: 7px 12px; border-radius: var(--r-sm);
  font-size: 12.5px; font-weight: 500; letter-spacing: -0.01em; color: var(--text-2);
  transition: background var(--dur-1), color var(--dur-1);
}
.seg-btn:hover { color: var(--text); }
.seg-btn.on { background: var(--surface); color: var(--text); box-shadow: var(--shadow-sm); }
.seg-btn:focus-visible { outline: 2px solid var(--ring); outline-offset: -2px; }
</style>
