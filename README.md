# factory-frontend

Interface web para gerenciamento de insumos e otimização de produção industrial.

Construída com **Vue 3**, **Vite**, **Pinia** e **Vue I18n** — suporte a português e inglês.

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Framework | Vue 3 (Composition API + `<script setup>`) |
| Build | Vite 5 |
| Estado global | Pinia |
| Roteamento | Vue Router 4 |
| Internacionalização | Vue I18n 9 |
| HTTP | Axios |
| Testes | Vitest + Vue Test Utils + Happy DOM |

---

## Pré-requisitos

- Node.js 22+
- npm 10+
- Backend `factory-api` rodando em `http://localhost:8080`

---

## Como rodar

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/factory-api-front.git
cd factory-api-front

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

O Vite redireciona automaticamente todas as chamadas `/api/*` para `http://localhost:8080` via proxy — nenhuma configuração adicional de CORS é necessária em desenvolvimento.

---

## Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com hot reload |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Preview do build de produção localmente |
| `npm run test:unit` | Roda os testes uma vez (ideal para CI) |
| `npm run test:watch` | Roda os testes em modo watch (desenvolvimento) |

---

## Estrutura do Projeto

```
factory-api-front/
├── index.html                        # Ponto de entrada HTML
├── vite.config.js                    # Config do Vite: alias @/, proxy, Vitest
├── package.json
│
└── src/
    ├── main.js                       # Bootstrap: registra Pinia, Router e I18n
    ├── App.vue                       # Layout raiz: Topbar + RouterView
    │
    ├── assets/
    │   └── main.css                  # Design system global (variáveis, botões, inputs, tabelas)
    │
    ├── i18n/
    │   ├── pt-BR.json                # Strings em português
    │   └── en-US.json                # Strings em inglês
    |   └── index.js
    │
    ├── router/
    │   └── index.js                  # Definição das rotas
    │
    ├── services/
    │   └── api.js                    # Todas as chamadas HTTP organizadas por domínio
    │
    ├── composables/
    │   └── useToast.js               # Estado global do toast (success/error)
    │
    ├── components/
    │   ├── AppToast.vue              # Notificação flutuante no canto inferior direito
    │   └── ConfirmDialog.vue         # Modal de confirmação — retorna Promise<boolean>
    │
    ├── stores/
    │   ├── rawMaterial.js            # Estado + ações de matérias-primas
    │   ├── product.js                # Estado + ações de produtos
    │   └── __tests__/
    │       ├── rawMaterial.spec.js   # Testes do store de matérias-primas
    │       └── product.spec.js       # Testes do store de produtos
    │
    └── views/
        ├── RawMaterialsView.vue      # CRUD de matérias-primas
        ├── ProductsView.vue          # CRUD de produtos com editor de composição
        ├── ProductionView.vue        # Tela de otimização de produção
        └── __tests__/
            └── ProductionView.spec.js
```

---

## Rotas

| Rota | Componente | Descrição |
|---|---|---|
| `/` | — | Redireciona para `/raw-materials` |
| `/raw-materials` | `RawMaterialsView` | Listagem e CRUD de matérias-primas |
| `/products` | `ProductsView` | Listagem e CRUD de produtos |
| `/production` | `ProductionView` | Otimização de produção |

---

## Fluxo de dados

Nenhuma view faz chamada HTTP diretamente. O fluxo sempre segue:

```
View  →  Store (Pinia)  →  Service (Axios)  →  API REST
```

Após qualquer mutação (create/update), o store recarrega a lista completa via `fetchAll()` para garantir que os dados exibidos refletem o estado real do banco — incluindo relacionamentos como composições de produtos.

O `remove` é a exceção: usa remoção otimista direta no array local, sem refetch, para resposta imediata na UI.

---

## Internacionalização

A aplicação suporta **português (pt-BR)** e **inglês (en-US)**.

O idioma é alternado pelo botão **PT / EN** na navbar e persiste entre sessões via `localStorage`.

Para adicionar um novo idioma:

1. Crie o arquivo `src/i18n/xx-XX.json` com todas as chaves
2. Importe e registre no `src/main.js`:

```js
import xxXX from './i18n/xx-XX.json'

const i18n = createI18n({
  messages: {
    'pt-BR': ptBR,
    'en-US': enUS,
    'xx-XX': xxXX   // adicione aqui
  }
})
```

3. Adicione a opção no `toggleLocale` do `App.vue`

---

## Testes

Os testes cobrem stores e o componente principal de negócio:

```bash
npm run test:unit
```

| Arquivo | O que testa |
|---|---|
| `rawMaterial.spec.js` | fetchAll, create, update, remove — incluindo comportamento de erro |
| `product.spec.js` | fetchAll com composições, create, remove |
| `ProductionView.spec.js` | Renderização inicial, exibição de resultados, estado sem estoque |

Os testes usam **Vitest** com **Happy DOM** como ambiente de browser simulado. Todas as chamadas HTTP são mockadas com `vi.mock` — nenhuma dependência de rede ou backend é necessária para rodar os testes.

---

## Decisões de Arquitetura

### Por que Pinia e não Vuex?
Pinia é a solução oficial de estado para Vue 3. API mais simples, sem mutations obrigatórias, suporte nativo a TypeScript e integração com Vue DevTools. Vuex 4 ainda funciona, mas não recebe novos recursos.

### Por que `fetchAll` após create/update?
A alternativa seria fazer `push` / substituição manual no array local com o retorno da API. Porém, produtos têm composições com relacionamentos populados pelo backend — o retorno do `POST` nem sempre inclui o objeto completo com todos os dados aninhados. Recarregar a lista garante consistência sem lógica extra de merge no frontend.

### Por que `happy-dom` e não `jsdom`?
Happy DOM é significativamente mais rápido que jsdom e cobre todos os casos de uso necessários aqui. jsdom é mais completo em edge cases de browser, mas essa diferença não é relevante para testes de componentes Vue.

### Por que o alias `@` está duplicado no `vite.config`?
O Vitest resolve imports de forma independente do Vite. Sem o alias dentro do bloco `test: {}`, arquivos de spec que usam `@/` falham na resolução. A duplicação é intencional e necessária.

---

## Variáveis de ambiente

Por padrão o proxy aponta para `http://localhost:8080`. Para mudar o endereço do backend em desenvolvimento, crie um `.env.local`:

```env
VITE_API_BASE_URL=http://outro-servidor:8080
```

E ajuste o `vite.config.js`:

```js
proxy: {
  '/api': {
    target: process.env.VITE_API_BASE_URL || 'http://localhost:8080',
    changeOrigin: true
  }
}
```

---

## Victor Santos

Desenvolvido como teste técnico para vaga de Desenvolvedor Fullstack Júnior.
