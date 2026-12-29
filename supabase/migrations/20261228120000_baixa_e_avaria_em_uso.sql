-- Baixa por peça (sai do estoque da obra) e avaria com gravidade (pode continuar em uso).
-- Desenho: docs/superpowers/specs/2026-12-28-baixa-e-avaria-em-uso-design.md
-- Regras: baixa é POR PEÇA, só engenheiro, só em peça livre; nunca baixa geral/por empresa.
-- Avaria exige foto + motivo (RN-09); gravidade 'continua_em_uso' não tira a peça de uso.

-- Enums -------------------------------------------------------------------------------
create type public.motivo_baixa as enum
  ('devolucao_proprietario', 'fim_locacao', 'perda_roubo', 'venda', 'sucata', 'outro');

create type public.gravidade_avaria as enum ('tira_de_uso', 'continua_em_uso');

-- Avaria ganha gravidade; avaria avulsa (fora de devolução) não tem movimento.
alter table public.avaria
  add column gravidade public.gravidade_avaria not null default 'tira_de_uso';
-- FK composta (movimento_id, obra_id) com MATCH SIMPLE não é exigida quando a coluna é null.
alter table public.avaria alter column movimento_id drop not null;

-- Marca viva na peça: tem avaria aberta que não a tira de uso (segue operando, só marcada).
alter table public.unidade
  add column avaria_em_uso boolean not null default false;

-- Baixa: no máximo uma aberta por peça; reativar fecha a baixa. ------------------------
create table public.baixa (
  id uuid primary key default gen_random_uuid(),
  obra_id uuid not null,
  unidade_id uuid not null,
  motivo public.motivo_baixa not null,
  detalhes text,
  usuario_id uuid not null,
  criada_em timestamptz not null default now(),
  reativada_em timestamptz,
  reativada_por uuid,
  foreign key (unidade_id, obra_id) references public.unidade (id, obra_id)
);
create unique index baixa_aberta_por_unidade
  on public.baixa (unidade_id) where reativada_em is null;
create index baixa_obra on public.baixa (obra_id);

alter table public.baixa enable row level security;

-- Leitura por obra (quem lança/engenheiro); escrita só por RPC security definer.
create policy baixa_ler on public.baixa for select to authenticated
  using (privado.pode_lancar(obra_id));

-- Avaria avulsa (sem movimento) visível a quem lança na obra (não tem pessoa vinculada).
create policy avaria_ler_avulsa on public.avaria for select to authenticated
  using (movimento_id is null and privado.pode_lancar(obra_id));

revoke all on public.baixa from anon;
grant select on public.baixa to authenticated;

-- RPC: dar baixa numa peça livre (só engenheiro). Sai do estoque da obra. ---------------
create function public.registrar_baixa(
  p_obra uuid, p_unidade uuid, p_motivo public.motivo_baixa, p_detalhes text
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.unidade;
begin
  if not privado.eh_engenheiro(p_obra) then
    raise exception 'Só o engenheiro dá baixa.' using errcode = '42501';
  end if;
  select * into v from public.unidade where id = p_unidade and obra_id = p_obra for update;
  if v.id is null then
    raise exception 'Peça não encontrada.' using errcode = 'P0002';
  end if;
  if v.status <> 'livre' then
    raise exception 'Só dá baixa em peça livre.' using errcode = 'P0002';
  end if;
  update public.unidade set status = 'baixada', avaria_em_uso = false where id = v.id;
  insert into public.baixa (obra_id, unidade_id, motivo, detalhes, usuario_id)
    values (p_obra, p_unidade, p_motivo, p_detalhes, (select auth.uid()));
  insert into public.alteracao (obra_id, tabela, registro_id, campo, de, para, usuario_id)
    values (p_obra, 'unidade', v.id, 'status', 'livre', 'baixada', (select auth.uid()));
end;
$$;

-- RPC: reativar uma peça baixada (desfaz a baixa, só engenheiro). ----------------------
create function public.reativar_unidade(p_obra uuid, p_unidade uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.unidade;
begin
  if not privado.eh_engenheiro(p_obra) then
    raise exception 'Só o engenheiro reativa.' using errcode = '42501';
  end if;
  select * into v from public.unidade where id = p_unidade and obra_id = p_obra for update;
  if v.id is null or v.status <> 'baixada' then
    raise exception 'Peça não está baixada.' using errcode = 'P0002';
  end if;
  update public.unidade set status = 'livre' where id = v.id;
  update public.baixa set reativada_em = now(), reativada_por = (select auth.uid())
    where unidade_id = p_unidade and reativada_em is null;
  insert into public.alteracao (obra_id, tabela, registro_id, campo, de, para, usuario_id)
    values (p_obra, 'unidade', v.id, 'status', 'baixada', 'livre', (select auth.uid()));
end;
$$;

revoke all on function
  public.registrar_baixa(uuid, uuid, public.motivo_baixa, text),
  public.reativar_unidade(uuid, uuid)
  from public, anon;
grant execute on function
  public.registrar_baixa(uuid, uuid, public.motivo_baixa, text),
  public.reativar_unidade(uuid, uuid)
  to authenticated;
