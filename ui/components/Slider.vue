<script setup lang="ts">
defineProps<{ modelValue: number; min?: number; max?: number; step?: number }>();
defineEmits<{ (e: 'update:modelValue', v: number): void }>();
</script>

<template>
  <input
    type="range" class="slider"
    :value="modelValue" :min="min ?? 0" :max="max ?? 100" :step="step ?? 1"
    @input="$emit('update:modelValue', Number(($event.target as HTMLInputElement).value))"
  />
</template>

<style scoped>
.slider {
  -webkit-appearance: none; appearance: none; width: 100%; height: 6px;
  background: var(--surface-3); border-radius: var(--r-full); outline: none; cursor: pointer; margin: 8px 0;
}
.slider:focus-visible { box-shadow: 0 0 0 3px var(--accent-bg); }
.slider::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none; width: 18px; height: 18px;
  border-radius: var(--r-full); background: var(--text); border: 2px solid var(--surface);
  box-shadow: var(--shadow-md); cursor: pointer; transition: transform var(--dur-1) var(--ease);
}
.slider::-webkit-slider-thumb:active { transform: scale(1.15); }
.slider::-moz-range-thumb {
  width: 18px; height: 18px; border-radius: var(--r-full);
  background: var(--text); border: 2px solid var(--surface); box-shadow: var(--shadow-md); cursor: pointer;
}
</style>
