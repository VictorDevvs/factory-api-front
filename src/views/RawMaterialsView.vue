<template>
  <div>
    <AppToast />
    <ConfirmDialog ref="confirmRef" />

    <!-- Modal -->
    <Transition name="modal">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal">
          <div class="modal-header">
            <h1>{{ editing ? t('rawMaterial.editTitle') : t('rawMaterial.newTitle') }}</h1>
            <button class="btn btn-ghost btn-sm" @click="closeModal">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">{{ t('common.code') }}</label>
              <input v-model="form.code" class="input" :placeholder="t('common.code')" />
            </div>
            <div class="form-group">
              <label class="form-label">{{ t('common.name') }}</label>
              <input v-model="form.name" class="input" :placeholder="t('common.name')" />
            </div>
            <div class="flex gap-3">
              <div class="form-group" style="flex:1">
                <label class="form-label">{{ t('rawMaterial.stockQuantity') }}</label>
                <input v-model.number="form.stockQuantity" type="number" min="0" class="input" placeholder="0" />
              </div>
              <div class="form-group" style="flex:1">
                <label class="form-label">{{ t('rawMaterial.unit') }}</label>
                <input v-model="form.unit" class="input" :placeholder="t('rawMaterial.unitPlaceholder')" />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn" @click="closeModal">{{ t('common.cancel') }}</button>
            <button class="btn btn-primary" :disabled="saving" @click="save">
              <span v-if="saving" class="spinner"></span>
              {{ t('common.save') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Page -->
    <div class="card">
      <div class="card-header">
        <h1>{{ t('rawMaterial.title') }}</h1>
        <button class="btn btn-primary" @click="openCreate">+ {{ t('common.add') }}</button>
      </div>

      <div v-if="store.loading" class="empty">
        <span class="spinner"></span>
      </div>

      <div v-else-if="store.items.length === 0" class="empty">
        {{ t('common.noData') }}
      </div>

      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{{ t('common.code') }}</th>
              <th>{{ t('common.name') }}</th>
              <th>{{ t('rawMaterial.stockQuantity') }}</th>
              <th>{{ t('rawMaterial.unit') }}</th>
              <th>{{ t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in store.items" :key="item.id">
              <td class="mono">{{ item.code }}</td>
              <td>{{ item.name }}</td>
              <td>
                <span :class="['badge', item.stockQuantity === 0 ? 'badge-danger' : '']">
                  {{ item.stockQuantity }}
                </span>
              </td>
              <td class="mono">{{ item.unit }}</td>
              <td>
                <div class="flex gap-2">
                  <button class="btn btn-sm" @click="openEdit(item)">{{ t('common.edit') }}</button>
                  <button class="btn btn-sm btn-danger" @click="handleDelete(item.id)">{{ t('common.delete') }}</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRawMaterialStore } from '@/stores/rawMaterial'
import { useToast } from '@/composables/useToast'
import AppToast from '@/components/AppToast.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const { t } = useI18n()
const store = useRawMaterialStore()
const { show } = useToast()
const confirmRef = ref(null)
const showModal = ref(false)
const editing = ref(null)
const saving = ref(false)

const form = reactive({ code: '', name: '', stockQuantity: 0, unit: '' })

onMounted(() => store.fetchAll())

function openCreate() {
  editing.value = null
  Object.assign(form, { code: '', name: '', stockQuantity: 0, unit: '' })
  showModal.value = true
}

function openEdit(item) {
  editing.value = item
  Object.assign(form, { code: item.code, name: item.name, stockQuantity: item.stockQuantity, unit: item.unit })
  showModal.value = true
}

function closeModal() { showModal.value = false }

async function save() {
  if (!form.code || !form.name || !form.unit) return
  saving.value = true
  try {
    if (editing.value) {
      await store.update(editing.value.id, { ...form })
    } else {
      await store.create({ ...form })
    }
    show(t('common.success'), 'success')
    closeModal()
  } catch {
    show(t('common.error'), 'error')
  } finally {
    saving.value = false
  }
}

async function handleDelete(id) {
  const ok = await confirmRef.value.open()
  if (!ok) return
  try {
    await store.remove(id)
    show(t('common.success'), 'success')
  } catch {
    show(t('common.error'), 'error')
  }
}
</script>

<style scoped>
.badge-danger { background: var(--danger-dim); color: var(--danger); border-color: rgba(224,85,85,0.25); }
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>