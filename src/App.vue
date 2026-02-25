<template>
  <div class="app-layout">
    <header class="topbar">
      <div class="topbar-brand">
        <span class="brand-icon">⬡</span>
        <span class="brand-name">FactoryOS</span>
      </div>

      <nav class="topbar-nav">
        <RouterLink to="/raw-materials" class="nav-link">{{ t('nav.rawMaterials') }}</RouterLink>
        <RouterLink to="/products" class="nav-link">{{ t('nav.products') }}</RouterLink>
        <RouterLink to="/production" class="nav-link nav-link--accent">{{ t('nav.production') }}</RouterLink>
      </nav>

      <div class="topbar-actions">
        <button class="locale-toggle btn btn-ghost btn-sm" @click="toggleLocale">
          {{ locale === 'pt-BR' ? 'EN' : 'PT' }}
        </button>
      </div>
    </header>

    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

function toggleLocale() {
  locale.value = locale.value === 'pt-BR' ? 'en-US' : 'pt-BR'
  localStorage.setItem('locale', locale.value)
}
</script>

<style scoped>
.app-layout { min-height: 100vh; display: flex; flex-direction: column; }

.topbar {
  height: 52px;
  background: var(--bg-2);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 32px;
  position: sticky;
  top: 0;
  z-index: 50;
}

.topbar-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.brand-icon {
  font-size: 1.2rem;
  color: var(--accent);
  line-height: 1;
}

.brand-name {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text);
}

.topbar-nav {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1;
}

.nav-link {
  padding: 6px 14px;
  border-radius: var(--radius);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--text-muted);
  transition: all 0.15s;
}
.nav-link:hover { color: var(--text); background: var(--bg-3); }
.nav-link.router-link-active { color: var(--text); background: var(--bg-3); }

.nav-link--accent.router-link-active {
  color: var(--accent);
  background: var(--accent-dim);
}

.topbar-actions { margin-left: auto; flex-shrink: 0; }

.main-content {
  flex: 1;
  padding: 28px 24px;
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
}

@media (max-width: 640px) {
  .topbar { padding: 0 16px; gap: 12px; }
  .brand-name { display: none; }
  .main-content { padding: 20px 16px; }
}
</style>