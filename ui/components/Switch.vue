<script setup lang="ts">
defineProps<{ modelValue: boolean; disabled?: boolean }>();
defineEmits<{ (e: 'update:modelValue', v: boolean): void }>();
</script>

<template>
  <button
    type="button" role="switch" class="sw"
    :class="{ on: modelValue }" :aria-checked="modelValue" :disabled="disabled"
    @click="$emit('update:modelValue', !modelValue)"
  >
    <span class="knob" />
  </button>
</template>

<style scoped>
.sw {
  position: relative; width: 42px; height: 25px; flex-shrink: 0;
  border-radius: var(--r-full); border: 1px solid var(--border);
  background: var(--surface-3); cursor: pointer; padding: 0;
  transition: background var(--dur-2) var(--ease-in-out), border-color var(--dur-2);
}
.sw:disabled { opacity: 0.5; cursor: not-allowed; }
.sw:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.sw.on { background: var(--text); border-color: var(--text); }
.knob {
  position: absolute; top: 2px; left: 2px; width: 19px; height: 19px;
  border-radius: var(--r-full); background: var(--surface);
  box-shadow: var(--shadow-sm);
  transition: transform var(--dur-2) var(--ease);
}
.sw.on .knob { transform: translateX(17px); background: var(--bg); }
</style>
