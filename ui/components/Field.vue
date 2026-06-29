<script setup lang="ts">
import { ref, computed } from 'vue';

const props = defineProps<{
  label?: string;
  modelValue: string | null | undefined;
  type?: string;
  placeholder?: string;
  autofocus?: boolean;
  textarea?: boolean;
  error?: string | null;
  mono?: boolean;
  disabled?: boolean;
}>();
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void; (e: 'submit'): void; (e: 'blur'): void }>();

const focused = ref(false);
const value = computed(() => props.modelValue ?? '');
const id = `f${Math.round(performance.now() * 1000) % 1e9}`;
</script>

<template>
  <div class="pm-field" :class="{ disabled }">
    <label v-if="label" :for="id" class="lab">{{ label }}</label>
    <div class="control" :class="{ focused, err: !!error, mono }">
      <span v-if="$slots.lead" class="lead"><slot name="lead" /></span>
      <textarea
        v-if="textarea"
        :id="id"
        :value="value"
        :placeholder="placeholder"
        :disabled="disabled"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
        @focus="focused = true"
        @blur="focused = false; emit('blur')"
      />
      <input
        v-else
        :id="id"
        :value="value"
        :type="type ?? 'text'"
        :placeholder="placeholder"
        :autofocus="autofocus"
        :disabled="disabled"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        @keydown.enter="emit('submit')"
        @focus="focused = true"
        @blur="focused = false; emit('blur')"
      />
      <div v-if="$slots.trail" class="trail"><slot name="trail" /></div>
    </div>
    <p v-if="error" class="err-msg">{{ error }}</p>
  </div>
</template>

<style scoped>
.pm-field { display: flex; flex-direction: column; gap: 6px; }
.lab { font-size: 12px; font-weight: 500; color: var(--text-2); letter-spacing: -0.01em; }
.control {
  display: flex; align-items: center; gap: 8px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  padding: 0 12px;
  transition: border-color var(--dur-1), box-shadow var(--dur-1), background var(--dur-1);
}
.control.focused { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-bg); background: var(--surface); }
.control.err { border-color: var(--err-border); }
.control.err.focused { box-shadow: 0 0 0 3px var(--err-bg); }
.control input, .control textarea {
  flex: 1; background: transparent; border: none; outline: none; width: 100%;
  font-size: 14px; color: var(--text); padding: 11px 0; caret-color: var(--accent);
}
.control.mono input, .control.mono textarea { font-family: var(--font-mono); letter-spacing: -0.01em; }
.control input::placeholder, .control textarea::placeholder { color: var(--text-3); }
.control textarea { resize: vertical; min-height: 80px; line-height: 1.5; }
.lead { display: inline-flex; color: var(--text-3); }
.trail { display: flex; align-items: center; gap: 2px; }
.err-msg { margin: 0; font-size: 12px; color: var(--err); }
.disabled { opacity: 0.6; }
</style>
