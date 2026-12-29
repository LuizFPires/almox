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

-- Como a marca estava antes da devolução, para o estorno poder devolvê-la.
alter table public.movimento_item
  add column avaria_em_uso_antes boolean not null default false;

-- Trilha: toda mudança da marca e quem registrou cada avaria avulsa (na devolução, o autor
-- já está no movimento).
create trigger unidade_log_avaria after update of avaria_em_uso on public.unidade
  for each row execute function privado.registrar_alteracoes('id', 'avaria_em_uso');
create trigger avaria_log_avulsa after insert on public.avaria
  for each row when (new.movimento_id is null)
  execute function privado.registrar_alteracoes('id', 'gravidade');

-- Baixa: no máximo uma aberta por peça; reativar fecha a baixa. ------------------------
create table public.baixa (
  id uuid primary key default gen_random_uuid(),
  obra_id uuid not null,
  unidade_id uuid not null,
  motivo public.motivo_baixa not null,
  detalhes text check (detalhes is null or (length(btrim(detalhes)) > 0 and length(detalhes) <= 300)),
  -- Marca de avaria na hora da baixa: reativar a devolve.
  avaria_em_uso_antes boolean not null default false,
  usuario_id uuid not null references public.usuario (id),
  criada_em timestamptz not null default now(),
  reativada_em timestamptz,
  reativada_por uuid references public.usuario (id),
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
  if length(p_detalhes) > 300 then
    raise exception 'Detalhes da baixa: texto de até 300 caracteres.' using errcode = '22023';
  end if;
  update public.unidade set status = 'baixada', avaria_em_uso = false where id = v.id;
  insert into public.baixa (obra_id, unidade_id, motivo, detalhes, avaria_em_uso_antes, usuario_id)
    values (p_obra, p_unidade, p_motivo, nullif(btrim(p_detalhes), ''), v.avaria_em_uso, (select auth.uid()));
  insert into public.alteracao (obra_id, tabela, registro_id, campo, de, para, usuario_id, usuario_nome)
    values (p_obra, 'unidade', v.id, 'status', 'livre', 'baixada', (select auth.uid()),
      (select nome from public.usuario where id = (select auth.uid())));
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
  update public.unidade
     set status = 'livre',
         avaria_em_uso = exists (select 1 from public.baixa b where b.unidade_id = v.id
                                  and b.reativada_em is null and b.avaria_em_uso_antes)
   where id = v.id;
  update public.baixa set reativada_em = now(), reativada_por = (select auth.uid())
    where unidade_id = p_unidade and reativada_em is null;
  insert into public.alteracao (obra_id, tabela, registro_id, campo, de, para, usuario_id, usuario_nome)
    values (p_obra, 'unidade', v.id, 'status', 'baixada', 'livre', (select auth.uid()),
      (select nome from public.usuario where id = (select auth.uid())));
end;
$$;

-- RPC: registrar avaria avulsa (fora da devolução), com gravidade. --------------------
-- 'continua_em_uso' só marca a peça; 'tira_de_uso' manda a peça livre para manutenção.
-- Peça em uso não pode ser tirada de uso aqui (isso acontece na devolução de quem a tem).
create function public.registrar_avaria(
  p_obra uuid, p_unidade uuid, p_motivo public.motivo_avaria, p_detalhes text,
  p_foto text, p_gravidade public.gravidade_avaria
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.unidade;
  v_id uuid;
begin
  if not privado.pode_lancar(p_obra) then
    raise exception 'Sem permissão nesta obra.' using errcode = '42501';
  end if;
  -- Foto desta obra, enviada por este usuário, ainda não usada (RN-09).
  if coalesce(p_foto, '') !~ ('^' || p_obra::text || '/[0-9a-f-]{36}\.jpg$')
     or not exists (
       select 1 from storage.objects o
        where o.bucket_id = 'avarias' and o.name = p_foto and o.owner_id = (select auth.uid())::text
     )
     or exists (select 1 from public.avaria a where a.foto_path = p_foto) then
    raise exception 'A avaria precisa de foto e motivo (RN-09).' using errcode = 'AL005';
  end if;
  if length(p_detalhes) > 300 then
    raise exception 'Detalhes da avaria: texto de até 300 caracteres.' using errcode = '22023';
  end if;
  select * into v from public.unidade where id = p_unidade and obra_id = p_obra for update;
  if v.id is null then
    raise exception 'Peça não encontrada.' using errcode = 'P0002';
  end if;
  if v.status = 'manutencao'::public.status_unidade then
    raise exception 'Peça já está em manutenção.' using errcode = '22023';
  end if;
  if v.status = 'baixada'::public.status_unidade then
    raise exception 'Peça baixada não recebe avaria.' using errcode = 'P0002';
  end if;
  if v.status = 'em_uso'::public.status_unidade
     and p_gravidade = 'tira_de_uso'::public.gravidade_avaria then
    raise exception 'Peça com alguém: só avaria que continua em uso. Para tirar de uso, registre na devolução.'
      using errcode = '22023';
  end if;
  insert into public.avaria (obra_id, unidade_id, movimento_id, motivo, foto_path, detalhes, gravidade)
    values (p_obra, p_unidade, null, p_motivo, p_foto, nullif(btrim(p_detalhes), ''), p_gravidade)
    returning id into v_id;
  if p_gravidade = 'continua_em_uso'::public.gravidade_avaria then
    update public.unidade set avaria_em_uso = true where id = v.id;
  else
    -- tira_de_uso numa peça livre: vai para manutenção e limpa a marca de em uso.
    update public.unidade
       set status = 'manutencao'::public.status_unidade, avaria_em_uso = false where id = v.id;
    insert into public.alteracao (obra_id, tabela, registro_id, campo, de, para, usuario_id, usuario_nome)
      values (p_obra, 'unidade', v.id, 'status', v.status::text, 'manutencao', (select auth.uid()),
      (select nome from public.usuario where id = (select auth.uid())));
  end if;
  return v_id;
end;
$$;

-- RPC: a avaria que continuava em uso foi resolvida (conserto feito no almoxarifado). -----
create function public.resolver_avaria(p_obra uuid, p_unidade uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not privado.pode_lancar(p_obra) then
    raise exception 'Sem permissão nesta obra.' using errcode = '42501';
  end if;
  update public.unidade set avaria_em_uso = false
   where id = p_unidade and obra_id = p_obra and avaria_em_uso;
  if not found then
    raise exception 'Peça sem avaria para resolver.' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function
  public.registrar_baixa(uuid, uuid, public.motivo_baixa, text),
  public.reativar_unidade(uuid, uuid),
  public.resolver_avaria(uuid, uuid),
  public.registrar_avaria(uuid, uuid, public.motivo_avaria, text, text, public.gravidade_avaria)
  from public, anon;
grant execute on function
  public.registrar_baixa(uuid, uuid, public.motivo_baixa, text),
  public.reativar_unidade(uuid, uuid),
  public.resolver_avaria(uuid, uuid),
  public.registrar_avaria(uuid, uuid, public.motivo_avaria, text, text, public.gravidade_avaria)
  to authenticated;

-- Devolução passa a respeitar a gravidade da avaria. Cada avaria no item pode trazer
-- "gravidade": 'continua_em_uso' (peça volta a livre, só marcada) ou 'tira_de_uso'
-- (vai para manutenção, comportamento padrão/legado). Baseada em 20261013030000_avaria_detalhes.
create or replace function public.registrar_devolucao(
  p_obra uuid,
  p_pessoa uuid,
  p_identificacao uuid,
  p_itens jsonb,
  p_chave uuid default null,
  p_token text default null,
  p_quando timestamptz default null
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_via public.via_movimento := 'manual';
  v_quando timestamptz := now();
  v_movimento uuid;
  v_item record;
  v_tipo public.tipo_ferramenta;
  v_unidades uuid[];
  v_avarias jsonb;
  v_n_avarias integer;
  v_com_ela integer;
  v_i integer;
  v_av jsonb;
  v_todas uuid[] := '{}';
  v_avariadas boolean[] := '{}';
  v_motivos text[] := '{}';
  v_fotos text[] := '{}';
  v_detalhes text[] := '{}';
  v_gravidades text[] := '{}';
begin
  if not privado.pode_lancar(p_obra) then
    raise exception 'Sem permissão para lançar nesta obra.' using errcode = '42501';
  end if;

  if p_chave is not null then
    select id into v_movimento from public.movimento
     where obra_id = p_obra and chave_cliente = p_chave
       and pessoa_id = p_pessoa and usuario_id = (select auth.uid()) and tipo = 'devolucao';
    if v_movimento is not null then
      return v_movimento;
    end if;
  end if;

  if not exists (select 1 from public.pessoa where id = p_pessoa and obra_id = p_obra) then
    raise exception 'Pessoa não encontrada nesta obra.' using errcode = 'P0002';
  end if;

  if p_quando is not null then
    if p_quando > now() + interval '5 minutes' or p_quando < now() - interval '24 hours' then
      raise exception 'Lançamento feito sem internet há mais de 24 h (ou com o relógio do celular errado). Lance de novo.'
        using errcode = 'AL012';
    end if;
    v_quando := least(p_quando, now());
  end if;

  if p_identificacao is not null then
    if p_quando is not null then
      raise exception 'Hora do celular só vale para o QR lido sem internet.' using errcode = '22023';
    end if;
    if not exists (
      select 1 from public.identificacao
       where id = p_identificacao and obra_id = p_obra and pessoa_id = p_pessoa
         and usuario_id = (select auth.uid()) and expira_em > now()
    ) then
      raise exception 'A conferência do capacete não vale mais. Leia o capacete de novo.' using errcode = 'AL001';
    end if;
    v_via := 'qr';
  end if;

  if p_token is not null then
    if p_identificacao is not null then
      raise exception 'Use a conferência ou o QR lido, não os dois.' using errcode = '22023';
    end if;
    if (privado.pessoa_por_token(p_obra, p_token)).id is distinct from p_pessoa then
      raise exception 'O QR lido no celular não é o capacete desta pessoa.' using errcode = 'AL013';
    end if;
    v_via := 'qr';
  end if;

  if jsonb_typeof(p_itens) is distinct from 'array' or jsonb_array_length(p_itens) = 0 then
    raise exception 'Informe o que voltou.' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_itens) e
     where jsonb_typeof(e) <> 'object'
        or coalesce(e ->> 'quantidade', '') !~ '^[1-9][0-9]{0,2}$'
        or coalesce(e ->> 'tipo', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        or jsonb_typeof(coalesce(e -> 'avarias', '[]')) <> 'array'
        or jsonb_array_length(coalesce(e -> 'avarias', '[]')) >
           case when coalesce(e ->> 'quantidade', '') ~ '^[1-9][0-9]{0,2}$' then (e ->> 'quantidade')::integer else 0 end
  ) or (select count(*) from jsonb_array_elements(p_itens) e) <>
       (select count(distinct e ->> 'tipo') from jsonb_array_elements(p_itens) e) then
    raise exception 'Lista de devolução inválida.' using errcode = '22023';
  end if;

  -- Cada avaria: motivo da lista e foto enviada por este usuário, desta obra, ainda não usada.
  if exists (
    select 1 from jsonb_array_elements(p_itens) e, jsonb_array_elements(coalesce(e -> 'avarias', '[]')) a
     where jsonb_typeof(a) <> 'object'
        or coalesce(a ->> 'motivo', '') not in ('quebrada', 'cabo_rompido', 'nao_liga', 'desgaste', 'peca_faltando')
        or coalesce(a ->> 'foto', '') !~ ('^' || p_obra::text || '/[0-9a-f-]{36}\.jpg$')
        or not exists (
          select 1 from storage.objects o
           where o.bucket_id = 'avarias' and o.name = a ->> 'foto' and o.owner_id = (select auth.uid())::text
        )
        or exists (select 1 from public.avaria v where v.foto_path = a ->> 'foto')
  ) or (
    select count(*) <> count(distinct a ->> 'foto')
      from jsonb_array_elements(p_itens) e, jsonb_array_elements(coalesce(e -> 'avarias', '[]')) a
  ) then
    raise exception 'Cada avaria precisa de foto e motivo (RN-09).' using errcode = 'AL005';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_itens) e, jsonb_array_elements(coalesce(e -> 'avarias', '[]')) a
     where a ? 'detalhes' and jsonb_typeof(a -> 'detalhes') not in ('string', 'null')
        or length(a ->> 'detalhes') > 300
  ) then
    raise exception 'Detalhes da avaria: texto de até 300 caracteres.' using errcode = '22023';
  end if;
  -- Gravidade opcional por avaria; ausente = tira de uso (legado).
  if exists (
    select 1 from jsonb_array_elements(p_itens) e, jsonb_array_elements(coalesce(e -> 'avarias', '[]')) a
     where coalesce(a ->> 'gravidade', 'tira_de_uso') not in ('tira_de_uso', 'continua_em_uso')
  ) then
    raise exception 'Gravidade de avaria inválida.' using errcode = '22023';
  end if;

  for v_item in
    select (e ->> 'tipo')::uuid as tipo, (e ->> 'quantidade')::integer as quantidade,
           coalesce(e -> 'avarias', '[]') as avarias
      from jsonb_array_elements(p_itens) e
  loop
    select * into v_tipo from public.tipo_ferramenta where id = v_item.tipo and obra_id = p_obra;
    if v_tipo.id is null then
      raise exception 'Ferramenta não encontrada nesta obra.' using errcode = 'P0002';
    end if;

    select array_agg(unidade_id) into v_unidades from (
      select p.unidade_id from public.posse p join public.unidade u on u.id = p.unidade_id
       where p.pessoa_id = p_pessoa and p.obra_id = p_obra and u.tipo_id = v_tipo.id
         and (v_via = 'qr' or p.via = 'manual')
       order by p.desde, length(u.codigo), u.codigo
       limit v_item.quantidade
       for update of p
    ) x;
    if coalesce(array_length(v_unidades, 1), 0) < v_item.quantidade then
      select count(*) into v_com_ela from public.posse p join public.unidade u on u.id = p.unidade_id
       where p.pessoa_id = p_pessoa and p.obra_id = p_obra and u.tipo_id = v_tipo.id;
      if v_com_ela >= v_item.quantidade then
        raise exception '% saiu com o capacete: só volta com o capacete de quem pegou (RN-02).', v_tipo.nome
          using errcode = 'AL004';
      end if;
      raise exception 'Não tem tantas % para devolver %: só %.', v_tipo.nome,
        case when v_via = 'qr' then 'com ela' else 'sem QR' end,
        coalesce(array_length(v_unidades, 1), 0) using errcode = 'AL003';
    end if;

    v_avarias := v_item.avarias;
    v_n_avarias := jsonb_array_length(v_avarias);
    for v_i in 1 .. v_item.quantidade loop
      v_av := case when v_i <= v_n_avarias then v_avarias -> (v_i - 1) end;
      v_todas := v_todas || v_unidades[v_i];
      v_avariadas := v_avariadas || (v_i <= v_n_avarias);
      v_motivos := v_motivos || (v_av ->> 'motivo');
      v_fotos := v_fotos || (v_av ->> 'foto');
      v_detalhes := v_detalhes || nullif(btrim(v_av ->> 'detalhes'), '');
      v_gravidades := v_gravidades || coalesce(nullif(v_av ->> 'gravidade', ''), 'tira_de_uso');
    end loop;
  end loop;

  select greatest(v_quando, coalesce(max(p.desde), v_quando)) into v_quando
    from public.posse p where p.unidade_id = any (v_todas);

  insert into public.movimento (obra_id, tipo, pessoa_id, usuario_id, via, chave_cliente,
    criado_em, recebido_em)
  values (p_obra, 'devolucao', p_pessoa, (select auth.uid()), v_via, p_chave,
    v_quando, case when p_quando is not null then now() end)
  returning id into v_movimento;

  for v_i in 1 .. coalesce(array_length(v_todas, 1), 0) loop
    insert into public.movimento_item (movimento_id, obra_id, unidade_id, avariada, retirada_id,
      avaria_em_uso_antes)
    values (v_movimento, p_obra, v_todas[v_i], v_avariadas[v_i],
      (select movimento_retirada_id from public.posse where unidade_id = v_todas[v_i]),
      (select avaria_em_uso from public.unidade where id = v_todas[v_i]));
    delete from public.posse where unidade_id = v_todas[v_i];
    update public.unidade
       set status = (case
                       when not v_avariadas[v_i] then 'livre'
                       when v_gravidades[v_i] = 'continua_em_uso' then 'livre'
                       else 'manutencao' end)::public.status_unidade,
           -- Voltar em ordem não conserta: a marca anterior fica até alguém resolver.
           avaria_em_uso = case when v_avariadas[v_i]
                                then v_gravidades[v_i] = 'continua_em_uso'
                                else avaria_em_uso end
     where id = v_todas[v_i];
    if v_avariadas[v_i] then
      insert into public.avaria (obra_id, unidade_id, movimento_id, motivo, foto_path, detalhes, gravidade)
      values (p_obra, v_todas[v_i], v_movimento, v_motivos[v_i]::public.motivo_avaria, v_fotos[v_i],
              v_detalhes[v_i], coalesce(v_gravidades[v_i], 'tira_de_uso')::public.gravidade_avaria);
    end if;
  end loop;

  return v_movimento;
end;
$$;

-- Estorno: a situação esperada depende da gravidade, e a marca volta ao que era. ---------
create or replace FUNCTION public.estornar_movimento(p_obra uuid, p_movimento uuid, p_motivo text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v public.movimento;
  v_estorno uuid;
  v_item record;
  v_origem public.movimento;
begin
  if not privado.eh_engenheiro(p_obra) then
    raise exception 'Só o engenheiro estorna lançamentos.' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_motivo, ''))) < 5 then
    raise exception 'Escreva o motivo do estorno.' using errcode = '22023';
  end if;
  select * into v from public.movimento where id = p_movimento and obra_id = p_obra for update;
  if v.id is null or v.tipo not in ('retirada', 'devolucao') then
    raise exception 'Lançamento não encontrado.' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.movimento where estorno_de = v.id) then
    raise exception 'Este lançamento já foi estornado.' using errcode = 'AL006';
  end if;
  -- Nada depois com as mesmas peças.
  if exists (
    select 1 from public.movimento_item i
      join public.movimento_item j on j.unidade_id = i.unidade_id and j.movimento_id <> i.movimento_id
      join public.movimento m on m.id = j.movimento_id
     where i.movimento_id = v.id and m.ordem > v.ordem
       -- o par lançamento estornado + estorno já se anulou: não conta
       and m.tipo <> 'estorno' and not exists (select 1 from public.movimento e where e.estorno_de = m.id)
  ) then
    raise exception 'As peças deste lançamento já tiveram outro movimento. Estorne primeiro o mais novo.'
      using errcode = 'AL007';
  end if;

  insert into public.movimento (obra_id, tipo, pessoa_id, usuario_id, via, estorno_de, obs)
  values (p_obra, 'estorno', v.pessoa_id, (select auth.uid()), v.via, v.id, trim(p_motivo))
  returning id into v_estorno;

  for v_item in
    select i.unidade_id, i.retirada_id, i.avaria_em_uso_antes, u.status,
           exists (select 1 from public.avaria a where a.movimento_id = v.id
                    and a.unidade_id = i.unidade_id and a.gravidade = 'tira_de_uso') as tirou_de_uso
      from public.movimento_item i
      join public.unidade u on u.id = i.unidade_id
     where i.movimento_id = v.id
     for update of u
  loop
    insert into public.movimento_item (movimento_id, obra_id, unidade_id)
    values (v_estorno, p_obra, v_item.unidade_id);
    if v.tipo = 'retirada' then
      if not exists (select 1 from public.posse where unidade_id = v_item.unidade_id and movimento_retirada_id = v.id) then
        raise exception 'As peças deste lançamento mudaram depois. Estorne primeiro o mais novo.' using errcode = 'AL007';
      end if;
      delete from public.posse where unidade_id = v_item.unidade_id;
      update public.unidade set status = 'livre' where id = v_item.unidade_id;
    else
      -- Ainda como a devolução deixou (sem conserto ou baixa no meio).
      if v_item.status <> (case when v_item.tirou_de_uso then 'manutencao' else 'livre' end)::public.status_unidade
         or exists (select 1 from public.alteracao l
                     where l.registro_id = v_item.unidade_id and l.tabela = 'unidade'
                       and l.campo = 'status' and l.criado_em > coalesce(v.recebido_em, v.criado_em)) then
        raise exception 'As peças deste lançamento mudaram depois. Estorne primeiro o mais novo.' using errcode = 'AL007';
      end if;
      select * into v_origem from public.movimento where id = v_item.retirada_id;
      insert into public.posse (unidade_id, obra_id, pessoa_id, desde, via, movimento_retirada_id)
      values (v_item.unidade_id, p_obra, v.pessoa_id, v_origem.criado_em, v_origem.via, v_origem.id);
      -- A marca de avaria volta ao que era, salvo se alguém mexeu nela depois da devolução.
      update public.unidade
         set status = 'em_uso',
             avaria_em_uso = case
               when exists (select 1 from public.alteracao l
                             where l.registro_id = v_item.unidade_id
                               and l.tabela = 'unidade' and l.campo = 'avaria_em_uso'
                               and l.criado_em > coalesce(v.recebido_em, v.criado_em))
                 or exists (select 1 from public.avaria a
                             where a.unidade_id = v_item.unidade_id and a.movimento_id is null
                               and a.criado_em > coalesce(v.recebido_em, v.criado_em))
               then avaria_em_uso else v_item.avaria_em_uso_antes end
       where id = v_item.unidade_id;
    end if;
  end loop;

  return v_estorno;
end;
$function$;

-- Retenção (LGPD): a foto da avaria que continuou em uso vence a partir de quando a marca saiu.
create or replace FUNCTION public.fotos_vencidas(p_limite integer DEFAULT 100)
 RETURNS SETOF text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select a.foto_path from public.avaria a
   where a.foto_apagada_em is null
     -- Marca ainda aberta (inclusive devolvida ao reativar): a foto continua valendo.
     and not (a.gravidade = 'continua_em_uso'
              and exists (select 1 from public.unidade u where u.id = a.unidade_id and u.avaria_em_uso))
     and exists (
       select 1 from public.alteracao l
        where l.tabela = 'unidade' and l.registro_id = a.unidade_id
          and ((l.campo = 'status' and (l.de = 'manutencao' or l.para = 'baixada'))
            or (a.gravidade = 'continua_em_uso' and l.campo = 'avaria_em_uso' and l.de = 'true'))
          and l.criado_em > a.criado_em
          and l.criado_em < now() - make_interval(months => (select meses_fotos from privado.retencao)))
   order by a.criado_em
   limit least(greatest(p_limite, 1), 500);
$function$;
