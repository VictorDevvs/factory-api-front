# FactoryOS — Frontend

Vue 3 + Vite · Pinia · Vue Router · Vue I18n · Vitest

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
npm run test:unit  # run unit tests
npm run build      # production build
```

O frontend espera o backend rodando em `http://localhost:8080`.
O Vite proxy redireciona `/api/*` automaticamente.

## Internacionalização

Alterne entre **pt-BR** e **en-US** pelo botão no canto superior direito da navbar.
Os arquivos de tradução estão em `src/i18n/`.

## Estrutura

```
src/
├── views/          # RawMaterialsView, ProductsView, ProductionView
├── stores/         # Pinia stores (rawMaterial, product)
├── services/       # Axios API calls
├── components/     # AppToast, ConfirmDialog
├── composables/    # useToast
├── i18n/           # pt-BR.json, en-US.json
└── router/         # Vue Router config
```