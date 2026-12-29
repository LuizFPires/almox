# Desenho — Baixa de peça e avaria que não tira de uso

Data: 2026-12-28 · Autor: Luiz Felipe (com Claude) · Status: aprovado

## Intenção e porquê

Duas melhorias no Almox, pedidas pelo usuário:

1. **Dar baixa numa peça** devolvida (ao proprietário, fim de locação, perda,
   venda, sucata). A peça sai do estoque da obra e deixa de contar como
   "equipamento na obra".
2. **Sinalizar uma avaria sem tirar o equipamento de uso.** Nem toda avaria
   inutiliza a ferramenta; hoje toda avaria manda a peça para manutenção.

Porquê: o estoque precisa refletir a realidade física do canteiro (o que
realmente está lá e utilizável). Peça devolvida ao dono não é "da obra"; peça
com arranhão ainda trabalha.

## Estado atual (o que já existe)

- `status_unidade` = `livre | em_uso | manutencao | baixada`. Peça `baixada`
  **já não conta** no estoque (`lib/dominio/estoque.ts`: `status !== 'baixada'`).
- Baixa hoje só existe como desfecho de manutenção: `concluir_manutencao(obra,
  unidade, 'baixada')` (RPC em `...220000_devolucao.sql`), só engenheiro, e a
  peça **precisa estar em `manutencao`**. Não há caminho para baixar uma peça
  boa e livre.
- Avaria só é criada **na devolução** (`registrar_devolucao`), exige foto +
  motivo (RN-09 / regra #6 do CLAUDE.md) e **sempre** manda a peça para
  `manutencao`. A tela `/avaria/[id]` apenas **exibe** uma avaria. Não há
  campo de gravidade nem tela de avaria avulsa.
- Pontos de código relevantes:
  - Estoque: `lib/dominio/estoque.ts`, `app/(app)/estoque/*`.
  - Unidades por tipo (engenheiro): `app/(app)/cadastros/ferramenta/[id]/page.tsx`.
  - Manutenção: `app/(app)/manutencao/*`, `concluir_manutencao`.
  - Devolução + avaria: `app/(app)/pessoa/[id]/devolucao/{FluxoDevolucao,FotoAvaria,acoes}.tsx`,
    RPC `registrar_devolucao` em `...220000_devolucao.sql`.
  - Tabela `avaria`: `obra_id, unidade_id, movimento_id, motivo, foto_path` (+ detalhes/valor em migrations posteriores).

## Impacto nas regras de negócio (CLAUDE.md)

As duas melhorias **alteram** regras gravadas e precisam de decisão registrada
(não contornar — regra #4):

- Regra #6 "Avaria → a unidade vai para `manutencao`" passa a ter exceção:
  avaria **continua_em_uso** não muda o status.
- "Não criar baixa geral": **continua valendo**. A baixa aqui é **por peça**,
  individual, só pelo engenheiro, com motivo. **Não** é baixa por empresa nem
  "baixa geral".
- Regra #1 "quem pegou, devolve" preservada: só se baixa peça **livre**; peça
  `em_uso` tem de ser devolvida antes.
- Movimentos continuam imutáveis; baixa/avaria não apagam histórico.

## Decisões (confirmadas com o usuário)

- **Baixa** só em peça **livre**. Peça `em_uso` → devolver primeiro.
- **Reativar** (desfazer a baixa) existe, só engenheiro, para corrigir engano.
- **Avaria** ganha **gravidade**: `tira_de_uso` (→ manutenção, como hoje) ou
  `continua_em_uso` (peça segue livre/em uso, só marcada).
- A escolha de gravidade aparece **na devolução** e também numa ação
  **avulsa** "Registrar avaria" na ficha da peça (a qualquer momento).
- Foto + motivo continuam **obrigatórios** em toda avaria (mantém RN-09).

## Abordagens consideradas

**Baixa — como guardar o motivo:**

- (A) Só registrar em `alteracao` (como `concluir_manutencao` faz hoje).
  Simples, mas o motivo da baixa fica solto num log genérico e é difícil
  mostrar "por que está baixada" e sustentar o reativar.
- (B) **Escolhida:** tabela dedicada `baixa` (uma baixa aberta por unidade,
  no espírito de `posse`/`avaria`), com motivo tipado, detalhes, autor e data;
  reativar fecha a baixa. Casa com o padrão do repo e dá base para a ficha e
  para auditoria. Também grava em `alteracao` para a trilha de status.

**Avaria — onde fica a gravidade:**

- (A) Nova tabela de severidade. Excesso: a severidade é atributo da própria
  avaria.
- (B) **Escolhida:** coluna `gravidade` na tabela `avaria`
  (`default 'tira_de_uso'`, preservando dados existentes). O RPC decide o
  status da peça a partir da gravidade.

**Avaria avulsa — RPC:**

- Reaproveitar `registrar_devolucao` não serve (avaria avulsa não é devolução).
  Criar RPC `registrar_avaria` próprio, transacional, que insere a avaria e
  ajusta o status conforme gravidade e situação da peça.

## Desenho

### Banco (nova migration, nunca editar as aplicadas)

- `create type public.motivo_baixa as enum ('devolucao_proprietario',
  'fim_locacao', 'perda_roubo', 'venda', 'sucata', 'outro');`
- `create type public.gravidade_avaria as enum ('tira_de_uso',
  'continua_em_uso');`
- `alter table public.avaria add column gravidade public.gravidade_avaria
  not null default 'tira_de_uso';`
- `create table public.baixa (unidade_id, obra_id, motivo, detalhes,
  usuario_id, criada_em, reativada_em null, reativada_por null, …)` com FK
  `(unidade_id, obra_id) → unidade`, índice único garantindo **uma baixa
  aberta** por unidade (`reativada_em is null`). RLS por obra, grants
  explícitos, `revoke … from anon`.
- RPCs `security definer`, `set search_path = ''`:
  - `registrar_baixa(p_obra, p_unidade, p_motivo, p_detalhes)` — só
    engenheiro; peça tem de estar `livre`; seta `baixada`; insere `baixa`;
    grava `alteracao`.
  - `reativar_unidade(p_obra, p_unidade)` — só engenheiro; peça tem de estar
    `baixada`; seta `livre`; fecha a `baixa`; grava `alteracao`.
  - `registrar_avaria(p_obra, p_unidade, p_motivo, p_detalhes, p_foto,
    p_gravidade)` — quem pode lançar; exige foto desta obra/usuário ainda não
    usada e motivo; insere `avaria`; se `tira_de_uso` **e** peça `livre` →
    `manutencao`; se `continua_em_uso` → mantém status; se a peça está
    `em_uso`, só `continua_em_uso` é permitida (tira de uso acontece quando
    devolver).
  - Ajustar `registrar_devolucao`: cada item avariado lê `gravidade`
    (default `tira_de_uso`); só vai para `manutencao` quando `tira_de_uso`.
    `continua_em_uso` grava a avaria e **volta a peça a `livre`**.
- pgTAP (`supabase/tests`) para: baixa só engenheiro, baixa só em livre,
  reativar só em baixada, uma baixa aberta por peça; avaria `continua_em_uso`
  não muda status; avaria avulsa em `em_uso` recusa `tira_de_uso`; foto/motivo
  obrigatórios; peça baixada fora do estoque.

### Domínio (`lib/dominio`)

- `estoque.ts`: `UnidadeEstoque` ganha `avariadaEmUso: boolean`
  (peça com avaria aberta `continua_em_uso`). `baixada` continua excluída.
  Expor marca/contador para a UI mostrar o aviso sem tirar do "livre/no
  canteiro".
- Rótulos: `motivo_baixa` → texto de obra ("Devolvida ao proprietário", "Fim
  de locação", "Perda/roubo", "Venda", "Sucata", "Outro"); `gravidade` →
  "Tira de uso" / "Continua em uso". Testes unitários.

### Telas

- **Ficha da ferramenta** (`cadastros/ferramenta/[id]`, engenheiro): em cada
  unidade, ação **Dar baixa** (abre motivo + detalhes) quando `livre`;
  **Reativar** quando `baixada`. Chip de status já existe; acrescentar a ação
  e o rótulo do motivo da baixa.
- **Registrar avaria avulsa**: ação na peça (foto + motivo + gravidade),
  disponível a quem pode lançar. Local a confirmar no plano (ficha da peça /
  estoque); reutiliza o componente de foto da avaria (`FotoAvaria`).
- **Devolução** (`FluxoDevolucao`/`FotoAvaria`): ao marcar uma peça como
  avariada, escolher a gravidade ("Tira de uso" / "Continua em uso").
- **Estoque** (`estoque.ts` + `TiposEstoque`): marca/badge nas peças com avaria
  `continua_em_uso`; elas seguem contando como livres/no canteiro. Peça baixada
  não aparece (já é o caso).
- **Manutenção**: inalterada (a baixa a partir de manutenção continua válida).

### Avisos / indenização

- Avaria `continua_em_uso` **não** gera o fluxo de pendência/indenização por
  padrão (a peça não saiu de operação). Confirmar no plano se o engenheiro
  ainda pode anexar valor manualmente; default: não dispara aviso automático.

## Não-objetivos / anti-objetivos

- **Não** criar baixa por empresa nem "baixa geral".
- **Não** permitir baixa de peça `em_uso` sem devolução.
- **Não** apagar/editar avarias nem movimentos existentes.
- **Não** mexer no painel da TV nem no fluxo de materiais.
- **Não** introduzir transferência de posse.

## Deixado para o builder / plano

- Local exato da ação "Registrar avaria avulsa" (ficha vs. estoque) e o perfil
  mínimo (almoxarife vs. engenheiro).
- Texto final dos rótulos e confirmações.
- Se a baixa deve aparecer na lista de histórico da obra (`/historico`).
- Comportamento de indenização para `continua_em_uso` (default: sem aviso).
- Atualizar `PRD.md`/`PLAN.md`/`CHANGELOG.md` conforme o fluxo do repo.
