<template>
  <div>
    <AppToast />
    <ConfirmDialog ref="confirmRef" />

    <!-- Modal -->
    <Transition name="modal">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal">
          <div class="modal-header">
            <h1>{{ editing ? t('product.editTitle') : t('product.newTitle') }}</h1>
            <button class="btn btn-ghost btn-sm" @click="closeModal">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">{{ t('common.code') }}</label>
              <input v-model="form.code" class="input" />
            </div>
            <div class="form-group">
              <label class="form-label">{{ t('common.name') }}</label>
              <input v-model="form.name" class="input" />
            </div>
            <div class="form-group">
              <label class="form-label">{{ t('product.saleValue') }}</label>
              <input v-model.number="form.saleValue" type="number" min="0.01" step="0.01" class="input" />
            </div>

            <div class="divider"></div>

            <div class="flex items-center justify-between" style="margin-bottom:8px">
              <h2>{{ t('product.composition') }}</h2>
              <button class="btn btn-sm" @click="addComposition">{{ t('product.addIngredient') }}</button>
            </div>

            <div v-if="form.compositions.length === 0" class="empty" style="padding:20px">
              {{ t('product.noComposition') }}
            </div>

            <div v-for="(comp, i) in form.compositions" :key="i" class="composition-row">
              <div class="form-group" style="flex:1">
                <label class="form-label">{{ t('product.rawMaterial') }}</label>
                <select v-model="comp.rawMaterialId" class="select">
                  <option value="" disabled>—</option>
                  <option v-for="rm in rawStore.items" :key="rm.id" :value="rm.id">
                    {{ rm.name }} ({{ rm.unit }})
                  </option>
                </select>
              </div>
              <div class="form-group" style="width:100px">
                <label class="form-label">{{ t('product.quantity') }}</label>
                <input v-model.number="comp.requiredQuantity" type="number" min="0.01" step="0.01" class="input" />
              </div>
              <button class="btn btn-sm btn-danger" style="margin-top:22px;flex-shrink:0" @click="removeComposition(i)">✕</button>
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
        <h1>{{ t('product.title') }}</h1>
        <button class="btn btn-primary" @click="openCreate">+ {{ t('common.add') }}</button>
      </div>

      <div v-if="store.loading" class="empty"><span class="spinner"></span></div>

      <div v-else-if="store.items.length === 0" class="empty">{{ t('common.noData') }}</div>

      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{{ t('common.code') }}</th>
              <th>{{ t('common.name') }}</th>
              <th>{{ t('product.saleValue') }}</th>
              <th class="hide-mobile">{{ t('product.composition') }}</th>
              <th>{{ t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in store.items" :key="item.id">
              <td class="mono">{{ item.code }}</td>
              <td>{{ item.name }}</td>
              <td class="text-accent font-mono">{{ formatCurrency(item.saleValue) }}</td>
              <td class="hide-mobile">
                <div class="comp-tags">
                  <span v-for="c in item.compositions" :key="c.id" class="comp-tag">
                    {{ c.rawMaterial?.name }} × {{ c.requiredQuantity }}
                  </span>
                </div>
              </td>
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
import { useProductStore } from '@/stores/product'
import { useRawMaterialStore } from '@/stores/rawMaterial'
import { useToast } from '@/composables/useToast'
import AppToast from '@/components/AppToast.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const { t } = useI18n()
const store = useProductStore()
const rawStore = useRawMaterialStore()
const { show } = useToast()
const confirmRef = ref(null)
const showModal = ref(false)
const editing = ref(null)
const saving = ref(false)

const form = reactive({ code: '', name: '', saleValue: 0, compositions: [] })

onMounted(async () => {
  await Promise.all([store.fetchAll(), rawStore.fetchAll()])
})

function formatCurrency(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
}

function openCreate() {
  editing.value = null
  Object.assign(form, { code: '', name: '', saleValue: 0, compositions: [] })
  showModal.value = true
}

function openEdit(item) {
  editing.value = item
  Object.assign(form, {
    code: item.code,
    name: item.name,
    saleValue: item.saleValue,
    compositions: item.compositions.map(c => ({
      rawMaterialId: c.rawMaterial?.id,
      requiredQuantity: c.requiredQuantity
    }))
  })
  showModal.value = true
}

function closeModal() { showModal.value = false }

function addComposition() {
  form.compositions.push({ rawMaterialId: '', requiredQuantity: 1 })
}
function removeComposition(i) { form.compositions.splice(i, 1) }

async function save() {
  if (!form.code || !form.name || form.compositions.length === 0) return
  saving.value = true
  try {
    const payload = {
      code: form.code,
      name: form.name,
      saleValue: form.saleValue,
      compositions: form.compositions.map(c => ({
        rawMaterialId: c.rawMaterialId,
        requiredQuantity: c.requiredQuantity
      }))
    }
    if (editing.value) {
      await store.update(editing.value.id, payload)
    } else {
      await store.create(payload)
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
.composition-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px;
  background: var(--bg-3);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  margin-bottom: 8px;
}
.comp-tags { display: flex; flex-wrap: wrap; gap: 4px; }
.comp-tag {
  padding: 2px 7px;
  background: var(--bg-3);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 0.7rem;
  font-family: var(--font-mono);
  color: var(--text-dim);
}
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>