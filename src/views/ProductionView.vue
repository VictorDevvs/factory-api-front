<template>
  <div>
    <AppToast />

    <!-- Hero -->
    <div class="production-hero">
      <div class="hero-content">
        <div class="hero-label">ALGORITHM</div>
        <h1 class="hero-title">{{ t('production.title') }}</h1>
        <p class="hero-subtitle">{{ t('production.subtitle') }}</p>
      </div>
      <button
        class="btn btn-primary run-btn"
        :disabled="running"
        @click="runOptimization"
      >
        <span v-if="running" class="spinner"></span>
        <span v-else class="run-icon">▶</span>
        {{ running ? t('production.running') : t('production.run') }}
      </button>
    </div>

    <!-- Result -->
    <Transition name="fade">
      <div v-if="result" class="result-area">

        <!-- Total Banner -->
        <div class="total-banner">
          <div class="total-label">{{ t('production.totalValue') }}</div>
          <div class="total-value">{{ formatCurrency(result.totalValue) }}</div>
        </div>

        <!-- Empty -->
        <div v-if="result.suggestions.length === 0" class="card">
          <div class="empty">{{ t('production.noSuggestions') }}</div>
        </div>

        <!-- Table -->
        <div v-else class="card">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{{ t('production.tableProduct') }}</th>
                  <th>{{ t('production.tableQty') }}</th>
                  <th>{{ t('production.tableUnit') }}</th>
                  <th class="text-right">{{ t('production.tableTotal') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(item, i) in result.suggestions"
                  :key="item.productCode"
                  class="result-row"
                  :style="{ animationDelay: `${i * 60}ms` }"
                >
                  <td>
                    <span class="rank">{{ i + 1 }}</span>
                  </td>
                  <td>
                    <div class="product-cell">
                      <span class="product-name">{{ item.productName }}</span>
                      <span class="product-code mono">{{ item.productCode }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="qty-badge">
                      {{ item.quantityToProduce }}
                      <span class="text-muted" style="font-size:0.65rem"> {{ t('production.units') }}</span>
                    </span>
                  </td>
                  <td class="mono text-muted">{{ formatCurrency(item.unitValue) }}</td>
                  <td class="text-right">
                    <span class="item-total">{{ formatCurrency(item.totalItemValue) }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </Transition>

    <!-- Idle state -->
    <div v-if="!result && !running" class="idle-state">
      <div class="idle-icon">◈</div>
      <p>{{ t('production.run') }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { productionApi } from '@/services/api'
import { useToast } from '@/composables/useToast'
import AppToast from '@/components/AppToast.vue'

const { t } = useI18n()
const { show } = useToast()
const running = ref(false)
const result = ref(null)

function formatCurrency(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
}

async function runOptimization() {
  running.value = true
  result.value = null
  try {
    const res = await productionApi.optimize()
    result.value = res.data
  } catch {
    show(t('common.error'), 'error')
  } finally {
    running.value = false
  }
}
</script>

<style scoped>
.production-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
  padding: 24px;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  border-left: 3px solid var(--accent);
}

.hero-label {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  color: var(--accent);
  margin-bottom: 6px;
}

.hero-title {
  font-size: 1.2rem;
  margin-bottom: 4px;
}

.hero-subtitle {
  color: var(--text-muted);
  font-size: 0.85rem;
}

.run-btn {
  padding: 12px 24px;
  font-size: 0.8rem;
  flex-shrink: 0;
}

.run-icon { font-size: 0.75rem; }

/* Total banner */
.total-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  background: linear-gradient(135deg, var(--accent-dim) 0%, transparent 100%);
  border: 1px solid rgba(240,165,0,0.3);
  border-radius: var(--radius-md);
  margin-bottom: 16px;
}

.total-label {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.total-value {
  font-family: var(--font-mono);
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--accent);
  letter-spacing: -0.02em;
}

/* Table rows */
.result-row {
  animation: slideUp 0.3s ease both;
}

.rank {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: var(--bg-3);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-muted);
}

.result-row:first-child .rank {
  background: var(--accent-dim);
  border-color: rgba(240,165,0,0.3);
  color: var(--accent);
}

.product-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.product-name { font-weight: 500; }
.product-code { font-size: 0.7rem; color: var(--text-muted); }

.qty-badge {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 600;
}

.item-total {
  font-family: var(--font-mono);
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--success);
}

.result-area { display: flex; flex-direction: column; gap: 0; }

/* Idle */
.idle-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 80px 20px;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  letter-spacing: 0.05em;
}

.idle-icon {
  font-size: 2.5rem;
  color: var(--border-active);
  line-height: 1;
}

/* Transitions */
.fade-enter-active { transition: opacity 0.3s, transform 0.3s; }
.fade-enter-from { opacity: 0; transform: translateY(12px); }

@media (max-width: 640px) {
  .production-hero { flex-direction: column; align-items: flex-start; }
  .run-btn { width: 100%; justify-content: center; }
  .total-value { font-size: 1.3rem; }
}
</style>