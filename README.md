# Attornatus • Listagem de Usuários

Aplicação Angular 17 (standalone) para gestão de usuários: listagem em tabela
com ordenação, paginação, alteração de status inline, cadastro/edição/exclusão
em modal, tema claro/escuro/automático e cobertura de testes.

## Stack

| Requisito             | Escolha                                                              |
| ---------------------- | ---------------------------------------------------------------------- |
| Framework               | Angular 17 (standalone components, sem NgModules)                    |
| UI                      | Angular Material 17 (tema `indigo-pink` + variáveis CSS customizadas) |
| Gerência de estado      | **NgRx** (arquitetura principal) + **Signals** (estado local/derivado) |
| Dados assíncronos       | RxJS (`debounceTime`, `switchMap`, `mergeMap`, `catchError`, `withLatestFrom`) |
| Testes                  | Jest + `jest-preset-angular`                                            |

### Por que NgRx + Signals dessa forma

- **NgRx é a arquitetura principal** do domínio "usuários": todo o fluxo de
  carregar, criar, editar, atualizar status e excluir usuários passa por
  Actions → Reducer → Effects, com o `UsersApiService` mockado sendo chamado
  exclusivamente pelos Effects (`users.effects.ts`).
- Uma **Facade** (`UsersFacade`) expõe o estado do Store como **Signals** (via
  `toSignal`), então os componentes nunca lidam com `Observable`/`async pipe`
  diretamente — só leem Signals e chamam métodos que despacham Actions.
- **Signals também cobrem o estado local e derivado da UI** que não faz
  sentido morar no Store global: ordenação da tabela, página atual, tamanho de
  página, e os totais/estatísticas exibidos no topo (`computed()` sobre a
  lista de usuários).
- **RxJS no filtro**: o campo de busca usa `debounceTime(300)` +
  `distinctUntilChanged()` diretamente no componente antes de despachar a
  Action de busca — evitando disparar uma ação (e uma "requisição") a cada
  tecla digitada.

## Como rodar

\`\`\`bash
npm install
npm start        # ng serve -> http://localhost:4200
\`\`\`

A rota raiz redireciona para `/usuarios`.

## Como rodar os testes

\`\`\`bash
npm test              # roda a suite uma vez com relatorio de cobertura no terminal
npm run test:watch    # modo watch
npm run test:coverage # gera relatorio HTML em ./coverage/lcov-report/index.html
\`\`\`

Situação atual: **101 testes, 100% passando, ~90% de cobertura de statements**
(bem acima dos 60% pedidos), cobrindo reducer, effects, facade, validadores,
serviço mockado, tema e todos os componentes.

## Estrutura de pastas

\`\`\`
src/app
├── core/
│   ├── models/user.model.ts            # Tipos de domínio (User, status, papel...)
│   ├── services/users-api.service.ts   # "data-access": API mockada em memória
│   ├── theme/theme.service.ts          # Tema claro/escuro/automático (Signals)
│   └── validators/                     # Validadores customizados (CPF, telefone)
├── features/users/
│   ├── data-access/                    # NgRx: actions, reducer, effects, facade
│   │   ├── users.actions.ts
│   │   ├── users.reducer.ts            # createFeature (reducer + seletores)
│   │   ├── users.effects.ts
│   │   ├── users.facade.ts             # Ponte Store -> Signals para a UI
│   │   └── users.state.ts
│   ├── ui/                             # Componentes de apresentação (dumb)
│   │   ├── user-table-row/             # Linha da tabela (selector de atributo)
│   │   ├── user-status-badge/          # Badge de status + menu de alteração
│   │   ├── user-stats/                 # Cards de estatísticas do topo
│   │   └── user-view-dialog/           # Modal somente leitura
│   ├── user-list/                      # Página: toolbar, tabela, paginação
│   └── user-form-dialog/               # Modal de criação/edição (Reactive Forms)
├── shared/confirm-dialog/              # Diálogo de confirmação genérico (exclusão)
├── app.routes.ts
└── app.config.ts                       # provideStore/provideState/provideEffects
\`\`\`

## Funcionalidades

### Listagem
- Tabela com colunas ordenáveis (usuário, e-mail, telefone, status) e
  paginação (itens por página + navegação primeira/anterior/próxima/última).
- Cards de estatísticas: total de usuários, usuários ativos e último acesso.
- Campo de pesquisa por nome com **debounce de 300ms** (RxJS no componente).
- Estado de **loading**, **erro** (com "Tentar novamente") e **vazio**.
- Alteração de **status** (Ativo/Inativo/Pendente/Bloqueado) direto na tabela,
  via menu no próprio badge.
- Ações por usuário: **visualizar** (modal somente leitura), **editar**,
  **excluir** (com diálogo de confirmação) e um menu "mais ações".
- Tema **claro/escuro/automático** (segue o sistema operacional), persistido
  no navegador.

### Cadastro / edição (modal)
- Formulário reativo com e-mail, nome, CPF, telefone e tipo de telefone.
- Validações por campo, incluindo **CPF com dígito verificador real** e
  telefone com validação de quantidade de dígitos.
- Botão "Salvar" desabilitado enquanto o formulário for inválido ou enquanto
  a requisição estiver em andamento.
- Em edição, o formulário é preenchido automaticamente.

## Requisitos técnicos atendidos

- **RxJS além de `map`/`tap`**: `debounceTime`, `distinctUntilChanged`,
  `switchMap`, `mergeMap`, `withLatestFrom`, `catchError`, `take`, `finalize` —
  todos em uso real nos Effects, na Facade e nos componentes.
- **Componentes 100% standalone** (nenhum `NgModule` de feature).
- **Sem memory leaks**: `takeUntilDestroyed` no filtro de busca; diálogos e
  chamadas da Facade usam Observables que completam sozinhos (`take(1)`,
  `afterClosed()`), sem `subscribe` pendurado.
- **Cobertura de testes > 60%** com Jest (atualmente ~90%).

## Diferenciais implementados

- **NgRx como arquitetura principal**, com separação clara de
  actions/reducer/effects/facade — o equivalente, dentro de um único projeto
  Angular CLI, a uma lib `data-access-users` de um monorepo Nx. As pastas
  `ui/` (componentes de apresentação) e `user-list`/`user-form-dialog`
  (feature) reforçam essa mesma separação.
- **Paginação** e **ordenação** client-side na listagem (Signals computados).
- Validação real de CPF (dígito verificador) e de telefone.
- Alteração de status, exclusão com confirmação e modal de visualização —
  melhorias em relação ao protótipo original.
- Tema claro/escuro/automático.

## Diferenciais não implementados (e por quê)

- **Nx Monorepo**: mantive um único projeto Angular CLI para reduzir a
  complexidade de setup; a separação de responsabilidades (data-access /
  feature / ui) foi replicada via pastas, como descrito acima.
