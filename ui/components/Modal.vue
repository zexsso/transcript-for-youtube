<script setup lang="ts">
import { watch, onUnmounted } from 'vue';
const props = defineProps<{ open: boolean; title?: string }>();
const emit = defineEmits<{ (e: 'close'): void }>();

function onKey(e: KeyboardEvent) { if (e.key === 'Escape') emit('close'); }
watch(() => props.open, (o) => {
  if (o) document.addEventListener('keydown', onKey);
  else document.removeEventListener('keydown', onKey);
});
onUnmounted(() => document.removeEventListener('keydown', onKey));
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="scrim" @click.self="emit('close')">
        <div class="sheet card" role="dialog" aria-modal="true">
          <header v-if="title || $slots.header" class="mh">
            <slot name="header"><h2 class="title" style="font-size:17px">{{ title }}</h2></slot>
            <button type="button" class="x" aria-label="Close" @click="emit('close')">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            </button>
          </header>
          <div class="body"><slot /></div>
          <footer v-if="$slots.footer" class="mf"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.scrim {
  position: fixed; inset: 0; z-index: 100;
  background: var(--overlay); backdrop-filter: blur(2px);
  display: flex; align-items: center; justify-content: center; padding: 20px;
}
.sheet { width: 100%; max-width: 380px; padding: 18px; display: flex; flex-direction: column; gap: 14px; box-shadow: var(--shadow-lg); }
.mh { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.x { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: var(--r-full);
  border: none; background: transparent; color: var(--text-3); cursor: pointer; transition: background var(--dur-1), color var(--dur-1); }
.x:hover { background: var(--surface-2); color: var(--text); }
.body { display: flex; flex-direction: column; gap: 12px; }
.mf { display: flex; gap: 8px; justify-content: flex-end; }

.modal-enter-active, .modal-leave-active { transition: opacity var(--dur-2) var(--ease); }
.modal-enter-active .sheet, .modal-leave-active .sheet { transition: transform var(--dur-2) var(--ease), opacity var(--dur-2) var(--ease); }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .sheet, .modal-leave-to .sheet { transform: translateY(12px) scale(0.98); opacity: 0; }
</style>
