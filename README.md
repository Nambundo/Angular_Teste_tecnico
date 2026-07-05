# 👥 Gerenciamento de Usuários

Aplicação desenvolvida como solução para o desafio técnico de **Desenvolvedor Front-end**, utilizando Angular 17, Angular Material, NgRx, Signals, RxJS e Jest.

O projeto implementa um sistema de gerenciamento de usuários com foco em boas práticas de arquitetura, componentização, gerenciamento de estado, reatividade e testes unitários.

Link Do Projecto Deploy : https://angular-teste-tecnico.vercel.app/usuarios

<img width="1901" height="912" alt="1" src="https://github.com/user-attachments/assets/db9b07eb-c059-45d1-953f-13a99f162d1f" />

<img width="1907" height="902" alt="8" src="https://github.com/user-attachments/assets/01be4a52-2484-4308-8bb5-283f2eece05b" />

## 🚀 Tecnologias Utilizadas

- Angular 17 (Standalone Components)
- TypeScript
- Angular Material 17
- NgRx (Store + Effects) + Signals
- RxJS
- SCSS (com variáveis CSS para temas claro/escuro)
- Jest + jest-preset-angular

---

## ✨ Funcionalidades

### Usuários
- ✅ Listagem de usuários em tabela
- ✅ Cadastro de usuário (modal)
- ✅ Edição de usuário (modal, preenchido automaticamente)
- ✅ Visualização detalhada (modal somente leitura)
- ✅ Exclusão com confirmação
- ✅ Alteração de status (Ativo / Inativo / Pendente / Bloqueado) direto na listagem
- ✅ Pesquisa por nome ou e-mail, com debounce de 300ms
- ✅ Ordenação por colunas (usuário, e-mail, telefone, status)
- ✅ Paginação (itens por página configurável)

### Interface
- ✅ Tema Claro / Escuro / Automático (segue o sistema operacional, persistido no navegador)
- ✅ Layout responsivo
- ✅ Notificações locais das últimas ações (criação, edição, exclusão, troca de status)
- ✅ Componentização (componentes de apresentação isolados em `ui/`)
- ✅ Material Design

### Validações
- ✅ E-mail obrigatório e com formato válido
- ✅ CPF obrigatório e validado (dígito verificador real, não só formato)
- ✅ Telefone obrigatório e validado
- ✅ Mensagens de erro por campo
- ✅ Botão "Salvar" desabilitado enquanto o formulário for inválido ou a requisição estiver em andamento

> **Nota:** os dados são mockados em memória (`UsersApiService`), com latência artificial simulando uma API real. Isso significa que a listagem **não persiste entre recarregamentos de página** — é o comportamento esperado, não um bug.

---

## ⭐ Diferenciais Implementados

- Angular Standalone Components (nenhum NgModule de feature)
- **NgRx como arquitetura principal** do domínio de usuários (actions, reducer, effects, seletores)
- **Signals** para estado local e derivado da UI (ordenação, paginação, notificações, estatísticas)
- RxJS com operadores reais em uso (`debounceTime`, `distinctUntilChanged`, `switchMap`, `mergeMap`, `withLatestFrom`, `catchError`, `take`, `finalize`)
- Facade que traduz o Store em Signals, evitando `async pipe`/`subscribe` espalhado pelos componentes
- Dialogs reutilizáveis (`ConfirmDialogComponent` genérico para qualquer confirmação)
- Responsividade
- Tema Claro / Escuro / Automático
- Validações customizadas (CPF com dígito verificador, telefone)
- Paginação e ordenação client-side
- Melhorias visuais em relação ao protótipo original (tabela em vez de cards simples, alteração de status inline, modal de visualização, notificações)
- Cobertura de testes superior ao mínimo solicitado

---

## 🤔 Decisões técnicas

**Por que NgRx *e* Signals, e não só um dos dois?**
NgRx é a fonte da verdade do domínio "usuários": toda mutação (criar, editar, excluir, trocar status) passa por Actions → Reducer → Effects, com o `UsersApiService` sendo chamado exclusivamente pelos Effects. Uma `UsersFacade` expõe esse estado como **Signals** (via `toSignal`), então os componentes nunca lidam com `Observable` diretamente.

Já o estado que é *só da tela* — coluna de ordenação, página atual, notificações locais, estatísticas derivadas — vive como Signals comuns dentro do próprio componente. Colocar isso no Store global adicionaria boilerplate sem nenhum ganho real, já que nada disso precisa ser compartilhado entre features ou sobreviver a navegação.

**Por que RxJS no filtro de busca?**
O campo de pesquisa usa `debounceTime(300)` + `distinctUntilChanged()` diretamente no componente, antes de despachar a Action de busca — evitando disparar uma ação (e uma "requisição") a cada tecla digitada.

---

## 📂 Estrutura do Projeto

```
src/
├── app/
│   ├── core/
│   │   ├── models/          # Tipos de domínio (User, status, papel...)
│   │   ├── services/        # UsersApiService (API mockada em memória)
│   │   ├── theme/           # ThemeService (Signals) — claro/escuro/automático
│   │   └── validators/      # Validadores customizados (CPF, telefone)
│   │
│   ├── features/
│   │   └── users/
│   │       ├── data-access/         # NgRx: actions, reducer, effects, facade
│   │       ├── ui/                  # Componentes de apresentação (dumb)
│   │       │   ├── user-table-row/
│   │       │   ├── user-status-badge/
│   │       │   ├── user-stats/
│   │       │   └── user-view-dialog/
│   │       ├── user-list/           # Página: toolbar, tabela, paginação
│   │       └── user-form-dialog/    # Modal de criação/edição
│   │
│   ├── shared/
│   │   └── confirm-dialog/  # Diálogo de confirmação genérico
│   │
│   ├── app.component.ts
│   ├── app.config.ts        # provideStore / provideState / provideEffects
│   └── app.routes.ts
│
├── styles.scss               # Variáveis CSS dos temas claro/escuro
└── index.html
```

---

## ⚙️ Requisitos

- Node.js 18.13 ou superior (recomendado 20+)
- npm 9 ou superior
- Angular CLI 17

---

## ▶️ Instalação

Clone o repositório:

```bash
git clone https://github.com/SEU_USUARIO/attornatus-usuarios.git
```

Entre na pasta do projeto:

```bash
cd attornatus-usuarios
```

Instale as dependências:

```bash
npm install
```

---

## ▶️ Executando a aplicação

```bash
npm start
```

A aplicação estará disponível em:

```
http://localhost:4200
```

---

## 🧪 Executando os testes

O projeto usa **Jest** (não Karma/Jasmine), então os testes rodam com:

```bash
npm test
```

Modo watch:

```bash
npm run test:watch
```

Relatório de cobertura (gera HTML em `coverage/lcov-report/index.html`):

```bash
npm run test:coverage
```

### Resultado atual

```
Test Suites: 15 passed
Tests:       105 passed
```

| Métrica | Cobertura |
|---------|----------:|
| Statements | **90%** |
| Lines | **91%** |
| Functions | **86%** |
| Branches | **64%** |

---

## 📦 Build de Produção

```bash
npm run build
```

Os arquivos gerados ficam em `dist/attornatus-usuarios`.

---

## 🏛 Arquitetura

O projeto segue uma arquitetura **Feature First**, priorizando:

- Separação de responsabilidades (`core` / `features` / `shared`)
- Componentização (componentes "burros" de apresentação separados dos containers)
- Reutilização de código
- Escalabilidade e manutenibilidade

Práticas de Angular moderno adotadas:

- Standalone Components
- Reactive Forms
- Signals (estado local e derivado)
- NgRx Store, Effects e Selectors (estado de domínio)
- RxJS (filtros, orquestração assíncrona)
- `ChangeDetectionStrategy.OnPush` na maioria dos componentes
- `takeUntilDestroyed` para evitar memory leaks em subscriptions

---

## 📄 Licença

Projeto desenvolvido exclusivamente para fins de avaliação técnica.
