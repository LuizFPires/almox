# Baixa de peça e avaria que não tira de uso — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permitir dar baixa individual numa peça livre (e reativar), e registrar avaria com gravidade que pode manter a peça em uso.

**Architecture:** Tudo passa por RPC transacional `security definer` (nunca insert direto do cliente). Status da peça (`status_unidade`) continua a fonte da verdade do estoque; `baixada` já é excluída da contagem. Avaria ganha coluna `gravidade`; `continua_em_uso` não altera o status. Baixa vira tabela própria (uma aberta por peça) + status `baixada`. UI por peça (baixa/reativar/avaria avulsa) na ficha da ferramenta; gravidade também na devolução; badge "avaria em uso" no estoque.

**Tech Stack:** Next.js (App Router) + React + TS strict · Supabase (Postgres, RLS, RPC) · Vitest (unidade) · pgTAP (banco) · Playwright (e2e).

**Spec:** `docs/superpowers/specs/2026-12-28-baixa-e-avaria-em-uso-design.md`

## Global Constraints

- Idioma do domínio em português: tabelas/colunas/funções/enum em `snake_case`, singular.
- Toda tabela/função/view nova: RLS ativa, `grant` explícito, `revoke … from anon`. Funções `security definer` com `set search_path = ''`.
- Nunca editar migration já aplicada; criar nova. Nome: `supabase/migrations/20261228120000_baixa_e_avaria_em_uso.sql`.
- Escritas de negócio só por RPC. Nada de `UPDATE`/`DELETE` em `movimento`/`movimento_item`.
- Baixa é **por peça**, só engenheiro. **Nunca** baixa por empresa nem "baixa geral".
- Baixa só em peça `livre`. Reativar só em peça `baixada`.
- Avaria exige **foto + motivo** sempre (RN-09). `continua_em_uso` não muda status.
- TS strict, sem `any`. Dinheiro em centavos. Alvos de toque ≥ 44 px; `aria-label` em botão só-ícone.
- Status label existente: `livre | em uso | manutenção | baixada`.

## Review Focus

- **Baixa de peça `em_uso`** → RPC deve recusar (`errcode 42501`/`P0002`); a peça com alguém só sai por devolução. (Task 2)
- **Reativar peça que não está baixada** → recusar; e reativar deve voltar para `livre`, não para `em_uso`. (Task 2)
- **Avaria `tira_de_uso` numa peça `em_uso`** (avulsa) → recusar (a peça está com alguém; tira de uso só na devolução). (Task 3)
- **Avaria `continua_em_uso` na devolução** → a peça volta a `livre` e a devolução conclui normalmente (não vai para `manutencao`, não vira pendência). (Task 4)
- **Peça `baixada` em contagens** → não entra em `total/livres/noCanteiro/manutencao`; peça com avaria `continua_em_uso` **continua** contando como livre/no canteiro, só marcada. (Task 5)

---

### Task 1: Migration base — enums, coluna de gravidade e tabela `baixa`

**Files:**
- Create: `supabase/migrations/20261228120000_baixa_e_avaria_em_uso.sql`
- Test: `supabase/tests/011_baixa_e_avaria.test.sql`

**Interfaces:**
- Produces: enum `public.motivo_baixa` = `('devolucao_proprietario','fim_locacao','perda_roubo','venda','sucata','outro')`; enum `public.gravidade_avaria` = `('tira_de_uso','continua_em_uso')`; coluna `public.avaria.gravidade public.gravidade_avaria not null default 'tira_de_uso'`; `public.avaria.movimento_id` passa a aceitar `null` (avaria avulsa não tem movimento); tabela `public.baixa (id uuid pk default gen_random_uuid(), obra_id uuid not null, unidade_id uuid not null, motivo public.motivo_baixa not null, detalhes text, usuario_id uuid not null default auth.uid(), criada_em timestamptz not null default now(), reativada_em timestamptz, reativada_por uuid)`, FK `(unidade_id, obra_id) → public.unidade (id, obra_id)`, índice único parcial `baixa_aberta_por_unidade on public.baixa (unidade_id) where reativada_em is null`.

- [ ] **Step 1: Escrever a migration** com os dois enums, o `alter table public.avaria add column gravidade …`, `alter table public.avaria alter column movimento_id drop not null` (a FK composta `(movimento_id, obra_id)` com MATCH SIMPLE não é exigida quando a coluna é null — ok para avaria avulsa), a tabela `public.baixa`, o índice único parcial, `alter table public.baixa enable row level security`, policy de `select` por obra (padrão `privado.pode_ver`/`pode_lancar` usado nas outras tabelas — seguir `avaria`), `revoke all on public.baixa from anon`, e `grant select on public.baixa to authenticated`. Sem `grant insert/update` (escrita só via RPC `security definer`).

- [ ] **Step 2: Escrever o teste pgTAP** `011_baixa_e_avaria.test.sql` com fixture mínima (obra, tipo, 1 unidade livre) e asserções: os enums existem com os rótulos esperados; `avaria.gravidade` existe com default `tira_de_uso`; `avaria.movimento_id` é nullable (`col_is_null`); `baixa` existe com RLS ativa; o índice único parcial impede duas baixas abertas na mesma unidade (`insert` duplicado com `reativada_em is null` falha). Use `plan(n)`.

- [ ] **Step 3: Rodar** `npx supabase db reset` e `npx supabase test db`. Esperado: migration aplica e o teste 011 passa.

- [ ] **Step 4: Commit** — `git add supabase/migrations/20261228120000_baixa_e_avaria_em_uso.sql supabase/tests/011_baixa_e_avaria.test.sql` / `git commit -m "feat(db): enums de baixa/gravidade e tabela baixa"`.

---

### Task 2: RPC `registrar_baixa` e `reativar_unidade`

**Files:**
- Modify: `supabase/migrations/20261228120000_baixa_e_avaria_em_uso.sql`
- Test: `supabase/tests/011_baixa_e_avaria.test.sql`

**Interfaces:**
- Consumes: tabela `public.baixa`, enum `public.motivo_baixa` (Task 1).
- Produces: `public.registrar_baixa(p_obra uuid, p_unidade uuid, p_motivo public.motivo_baixa, p_detalhes text) returns void`; `public.reativar_unidade(p_obra uuid, p_unidade uuid) returns void`. Ambas `security definer`, `set search_path = ''`, com `grant execute … to authenticated` e `revoke … from anon`.

- [ ] **Step 1: Escrever os testes** (acrescentar ao plan() do 011): como engenheiro, `registrar_baixa` numa peça livre → status vira `baixada` e há 1 linha em `baixa` aberta; `reativar_unidade` → status volta a `livre` e a baixa tem `reativada_em` preenchido. Como quem não é engenheiro → `registrar_baixa` lança `42501`. Peça `em_uso` → `registrar_baixa` lança (não é `livre`). `reativar_unidade` numa peça `livre` (não baixada) → lança. Cada RPC grava uma linha em `public.alteracao` (campo `status`).

- [ ] **Step 2: Rodar** `npx supabase test db`. Esperado: FAIL (funções não existem).

- [ ] **Step 3: Implementar as duas funções** na migration. `registrar_baixa`: checa `privado.eh_engenheiro(p_obra)`; `select … for update`; exige `status = 'livre'` (senão `errcode 'P0002'`); `update unidade set status='baixada'`; `insert into baixa (...)`; `insert into alteracao (...,'status','livre','baixada',auth.uid())`. `reativar_unidade`: checa engenheiro; exige `status='baixada'`; `update … set status='livre'`; `update baixa set reativada_em=now(), reativada_por=auth.uid() where unidade_id=p_unidade and reativada_em is null`; grava `alteracao`.

- [ ] **Step 4: Rodar** `npx supabase db reset && npx supabase test db`. Esperado: PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat(db): RPC registrar_baixa e reativar_unidade"`.

---

### Task 3: RPC `registrar_avaria` (avulsa)

**Files:**
- Modify: `supabase/migrations/20261228120000_baixa_e_avaria_em_uso.sql`
- Test: `supabase/tests/011_baixa_e_avaria.test.sql`

**Interfaces:**
- Consumes: enum `public.gravidade_avaria`, coluna `avaria.gravidade` (Task 1).
- Produces: `public.registrar_avaria(p_obra uuid, p_unidade uuid, p_motivo public.motivo_avaria, p_detalhes text, p_foto text, p_gravidade public.gravidade_avaria) returns uuid` (retorna o id da avaria). `security definer`, `set search_path=''`, grant a `authenticated`, revoke de `anon`.

- [ ] **Step 1: Escrever os testes**: quem pode lançar, peça `livre`, `p_gravidade='continua_em_uso'` → status **continua** `livre` e há 1 avaria com `gravidade='continua_em_uso'`. Peça `livre`, `tira_de_uso` → status vira `manutencao`. Peça `em_uso`, `tira_de_uso` → lança (tira de uso só na devolução). Peça `em_uso`, `continua_em_uso` → status continua `em_uso`, avaria gravada. Sem foto válida (não existe no storage/owner) ou sem motivo → lança `AL005`/`AL00x` como em `registrar_devolucao`. Sem permissão (`pode_lancar` falso) → `42501`.

- [ ] **Step 2: Rodar** `npx supabase test db`. Esperado: FAIL.

- [ ] **Step 3: Implementar** `registrar_avaria`: checa `privado.pode_lancar(p_obra)`; valida foto (desta obra, `owner = auth.uid()`, ainda não usada) e motivo como em `registrar_devolucao` (reaproveitar as mesmas verificações); `select … for update` da unidade; se peça `em_uso` e `p_gravidade='tira_de_uso'` → `raise exception` (`errcode '22023'`); `insert into avaria (obra_id, unidade_id, movimento_id, motivo, foto_path, gravidade)` com `movimento_id = null` (avaria avulsa não tem movimento); se `p_gravidade='tira_de_uso'` e peça `livre` → `update unidade set status='manutencao'` + `alteracao`; senão mantém. `return` o id. (`avaria.movimento_id` já é nullable pela Task 1.)

- [ ] **Step 4: Rodar** `npx supabase db reset && npx supabase test db`. Esperado: PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat(db): RPC registrar_avaria avulsa com gravidade"`.

---

### Task 4: `registrar_devolucao` honra a gravidade

**Files:**
- Modify: `supabase/migrations/20261228120000_baixa_e_avaria_em_uso.sql` (recriar a função com `create or replace`)
- Test: `supabase/tests/011_baixa_e_avaria.test.sql`

**Interfaces:**
- Consumes: coluna `avaria.gravidade` (Task 1). Formato de `p_itens`: cada avaria no array `avarias` passa a aceitar `gravidade` (`'tira_de_uso'`|`'continua_em_uso'`), default `'tira_de_uso'` quando ausente.
- Produces: `registrar_devolucao` atualizada (mesma assinatura). Nenhuma mudança de assinatura — só comportamento.

- [ ] **Step 1: Escrever os testes**: devolução de peça marcada avariada com `gravidade='continua_em_uso'` → após a devolução a peça fica `livre` (não `manutencao`) e a avaria gravada tem `gravidade='continua_em_uso'`; devolução com avaria sem gravidade (comportamento legado) → peça vai para `manutencao`. Reaproveitar fixture do 008 (ou criar local no 011).

- [ ] **Step 2: Rodar** `npx supabase test db`. Esperado: FAIL.

- [ ] **Step 3: Implementar** `create or replace function public.registrar_devolucao(...)` copiando a versão viva de `...220000_devolucao.sql` e alterando só o trecho da avaria: ler `v_av ->> 'gravidade'` (coalesce `'tira_de_uso'`), gravar em `avaria.gravidade`, e no `update public.unidade set status = …` usar `manutencao` apenas quando a gravidade for `tira_de_uso`; `continua_em_uso` segue o mesmo caminho das não-avariadas (`livre`). Manter todas as demais validações e o `grant`/`revoke` idênticos.

- [ ] **Step 4: Rodar** `npx supabase db reset && npx supabase test db`. Esperado: PASS (incluindo o 008 existente).

- [ ] **Step 5: Commit** — `git commit -m "feat(db): devolucao respeita avaria que continua em uso"`.

---

### Task 5: Domínio — estoque, rótulos de baixa e de gravidade

**Files:**
- Modify: `lib/dominio/estoque.ts`
- Create: `lib/dominio/baixa.ts`, `lib/dominio/baixa.test.ts`
- Modify: `lib/dominio/avaria.ts`
- Test: `lib/dominio/estoque.test.ts` (existe? senão criar), `lib/dominio/avaria.test.ts`

**Interfaces:**
- Consumes: nada de tasks anteriores (puro).
- Produces: `UnidadeEstoque` ganha `avariadaEmUso?: boolean`. `resumirEstoque` passa a expor, por tipo, `avariadasEmUso: number` e marca a linha correspondente. `rotuloMotivoBaixa(m: MotivoBaixa): string` e tipo `MotivoBaixa`. `rotuloGravidade(g: GravidadeAvaria): string` e tipo `GravidadeAvaria` em `avaria.ts`.

- [ ] **Step 1: Teste** em `baixa.test.ts`: `rotuloMotivoBaixa('devolucao_proprietario') === 'Devolvida ao proprietário'`, `'fim_locacao' → 'Fim de locação'`, `'perda_roubo' → 'Perda/roubo'`, `'venda' → 'Venda'`, `'sucata' → 'Sucata'`, `'outro' → 'Outro'`. Em `avaria.test.ts`: `rotuloGravidade('tira_de_uso') === 'Tira de uso'`, `'continua_em_uso' → 'Continua em uso'`. Em `estoque.test.ts`: uma unidade `livre` com `avariadaEmUso:true` continua em `livres`/`total` e aparece com marca; unidade `baixada` segue fora de tudo.

- [ ] **Step 2: Rodar** `npm test`. Esperado: FAIL.

- [ ] **Step 3: Implementar** os rótulos (objetos `Record<...,string>`) e ajustar `resumirEstoque`/`UnidadeEstoque` para carregar e contar `avariadaEmUso` sem removê-la das contagens de livre/no canteiro.

- [ ] **Step 4: Rodar** `npm test`. Esperado: PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat(dominio): rotulos de baixa/gravidade e marca de avaria em uso no estoque"`.

---

### Task 6: Camada de dados + tipos gerados

**Files:**
- Modify: `lib/dados/ferramentas.ts`, `lib/dados/lista.ts`
- Modify: `lib/supabase/tipos-banco.ts` (regenerado)
- Create/Modify: `lib/dados/baixa.ts` se precisar de leitura dedicada (motivo da baixa aberta por unidade)

**Interfaces:**
- Consumes: schema das Tasks 1–4; `UnidadeEstoque.avariadaEmUso` (Task 5).
- Produces: `buscarTipo` retorna cada unidade com `id`, `status` e `baixaMotivo: MotivoBaixa | null` (motivo da baixa aberta, se `baixada`). `dadosEstoque` retorna cada unidade com `avariadaEmUso` (existe avaria aberta `continua_em_uso` sem conserto/baixa posterior — por simplicidade v1: existe ao menos uma avaria `continua_em_uso` na unidade e a unidade não está `manutencao`/`baixada`).

- [ ] **Step 1: Regenerar tipos** — `npm run gen:types` (com `npx supabase start`). Se o ambiente não tiver supabase de pé, editar `tipos-banco.ts` à mão para incluir `baixa`, `avaria.gravidade` e os enums novos. Rodar `npm run lint` (typecheck) ao fim desta task.

- [ ] **Step 2: Ajustar `buscarTipo`** para trazer `id` da unidade (hoje traz só `codigo, status`) e o motivo da baixa aberta (join/`left join` em `baixa` com `reativada_em is null`, select de colunas explícito). Ajustar `dadosEstoque`/`TipoEstoque['unidades']` para incluir `avariadaEmUso` (ler de `avaria` por unidade; select explícito, sem `select *`).

- [ ] **Step 3: Rodar** `npm run lint`. Esperado: sem erros de tipo.

- [ ] **Step 4: Commit** — `git commit -m "feat(dados): unidade com id, motivo de baixa e flag de avaria em uso"`.

---

### Task 7: UI da ficha da ferramenta — dar baixa, reativar, registrar avaria

**Files:**
- Modify: `app/(app)/cadastros/ferramenta/[id]/page.tsx`
- Create: `app/(app)/cadastros/ferramenta/[id]/AcoesUnidade.tsx`, `app/(app)/cadastros/ferramenta/[id]/acoes.ts`
- Reuse: `app/(app)/pessoa/[id]/devolucao/FotoAvaria.tsx` (componente de foto)
- Test (e2e): `e2e/baixa-avaria.spec.ts`

**Interfaces:**
- Consumes: `buscarTipo` (Task 6: unidade com `id`, `status`, `baixaMotivo`); RPCs `registrar_baixa`, `reativar_unidade`, `registrar_avaria` (Tasks 2–3); `rotuloMotivoBaixa`, `rotuloGravidade` (Task 5).
- Produces: server actions `darBaixa(formData)`, `reativar(formData)`, `registrarAvaria(formData)` em `acoes.ts`, cada uma chamando o RPC via cliente server e revalidando a rota. Só engenheiro (a página já é engenheiro-only via `podeCadastrar`).

- [ ] **Step 1: e2e falhando** — login engenheiro, abrir ficha de um tipo, numa unidade `livre` acionar "Dar baixa" com motivo "Fim de locação" → a unidade passa a aparecer como `baixada` com o motivo; acionar "Reativar" → volta a `livre`. (Usar fixtures/seed existentes; marcar `test.fixme` se o seed não tiver engenheiro pronto e ajustar.)

- [ ] **Step 2: Rodar** `npm run e2e -- baixa-avaria`. Esperado: FAIL.

- [ ] **Step 3: Implementar** `AcoesUnidade.tsx` (client) com, por unidade: se `livre` → botão "Dar baixa" (abre seletor de `motivo_baixa` + detalhes + confirmação) e botão "Registrar avaria" (abre `FotoAvaria` + motivo + escolha de gravidade); se `baixada` → mostra o motivo e botão "Reativar" (confirmação). Fios de toque ≥ 44 px, `aria-label` nos botões só-ícone. `acoes.ts` com as três server actions chamando os RPCs e `revalidatePath`. Integrar na seção UNIDADES de `page.tsx` (hoje só chips).

- [ ] **Step 4: Rodar** `npm run e2e -- baixa-avaria` e `npm run lint`. Esperado: PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat(ui): baixa, reativar e avaria avulsa na ficha da ferramenta"`.

---

### Task 8: UI da devolução — escolher a gravidade da avaria

**Files:**
- Modify: `app/(app)/pessoa/[id]/devolucao/FluxoDevolucao.tsx`, `app/(app)/pessoa/[id]/devolucao/FotoAvaria.tsx`, `app/(app)/pessoa/[id]/devolucao/acoes.ts`
- Test (e2e): `e2e/devolucao-avaria-gravidade.spec.ts`

**Interfaces:**
- Consumes: `rotuloGravidade` (Task 5); `registrar_devolucao` atualizado (Task 4) — cada avaria no payload leva `gravidade`.
- Produces: o item de avaria montado em `acoes.ts` inclui `gravidade` (default `'tira_de_uso'`).

- [ ] **Step 1: e2e falhando** — devolução marcando uma peça como avariada, escolher "Continua em uso" → após concluir, a peça aparece no estoque como `livre` com marca de avaria, **não** em manutenção.

- [ ] **Step 2: Rodar** `npm run e2e -- devolucao-avaria-gravidade`. Esperado: FAIL.

- [ ] **Step 3: Implementar** no `FotoAvaria`/fluxo um par de opções "Tira de uso" / "Continua em uso" (default "Tira de uso") por peça avariada; propagar `gravidade` no JSON de `p_itens` em `acoes.ts`.

- [ ] **Step 4: Rodar** `npm run e2e -- devolucao-avaria-gravidade` e `npm run lint`. Esperado: PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat(ui): gravidade da avaria na devolucao"`.

---

### Task 9: UI do estoque — marca de "avaria em uso"

**Files:**
- Modify: `app/(app)/estoque/TiposEstoque.tsx` (e `page.tsx` se precisar passar o contador)
- Test: cobertura via `estoque.test.ts` (Task 5) + checagem visual no e2e da Task 8.

**Interfaces:**
- Consumes: `resumirEstoque` com `avariadasEmUso` e marca por linha (Task 5); `dadosEstoque` com `avariadaEmUso` (Task 6).

- [ ] **Step 1: Implementar** um selo discreto (ex.: ponto/etiqueta "avaria" em `aviso`) nas linhas de unidade com `avariadaEmUso`, sem alterar as cores de status (segue livre/no canteiro). Opcional: incluir no subtítulo do tipo "· N com avaria".

- [ ] **Step 2: Rodar** `npm run lint` e `npm test`. Esperado: PASS.

- [ ] **Step 3: Commit** — `git commit -m "feat(ui): marca de avaria em uso no estoque"`.

---

### Task 10: Documentação (PRD, PLAN, CHANGELOG)

**Files:**
- Modify: `PRD.md`, `PLAN.md`, `CHANGELOG.md`, `CLAUDE.md`

- [ ] **Step 1:** No `CLAUDE.md`, ajustar a regra #6 para a exceção `continua_em_uso` e registrar que existe baixa **por peça** (não geral). No `PRD.md` descrever baixa por peça + reativar e avaria com gravidade. Entrada no `CHANGELOG.md` com a data e as decisões. Marcar no `PLAN.md` se houver item correspondente.

- [ ] **Step 2: Commit** — `git commit -m "docs: baixa por peca e avaria que continua em uso"`.

---

## Notas de escopo (decididas aqui)

- **Avaria avulsa** fica na **ficha da ferramenta** (engenheiro). O almoxarife continua registrando avaria pela **devolução** (agora com gravidade). RPC `registrar_avaria` aceita `pode_lancar` para futura exposição ao almoxarife.
- **Indenização/aviso**: avaria `continua_em_uso` **não** gera aviso automático nem valor de reposição (a peça segue operando). Avisos de pendência (não-devolução) são inalterados.
- **Histórico global (`/historico`)** de baixa/avaria-avulsa: fora do escopo v1 (a baixa aparece na ficha da peça; tudo fica em `alteracao`/`avaria`).
