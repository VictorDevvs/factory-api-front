<template>
  <div v-if="visible" class="modal-overlay" @click.self="cancel">
    <div class="modal" style="max-width: 360px;">
      <div class="modal-header">
        <h1>{{ t('common.confirmDelete') }}</h1>
      </div>
      <div class="modal-footer">
        <button class="btn" @click="cancel">{{ t('common.cancel') }}</button>
        <button class="btn btn-danger" @click="confirm">{{ t('common.delete') }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const visible = ref(false)
let resolveFn = null

function open() {
  visible.value = true
  return new Promise(resolve => { resolveFn = resolve })
}
function confirm() { visible.value = false; resolveFn?.(true) }
function cancel() { visible.value = false; resolveFn?.(false) }

defineExpose({ open })
</script>