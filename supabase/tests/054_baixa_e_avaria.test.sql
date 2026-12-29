-- M13+ · Baixa por peça e avaria com gravidade. Usa o seed.
begin;
select plan(68);

-- Fixture: tipo e unidades na obra do seed --------------------------------------------
insert into public.tipo_ferramenta (id, obra_id, nome, icone, prefixo, valor_reposicao) values
  ('f0000000-0000-4000-8000-0000000000b1', 'a0000000-0000-4000-8000-000000000001', 'Furadeira teste', 'furadeira', 'TF', 20000);
insert into public.unidade (id, obra_id, tipo_id, codigo, status) values
  ('d2000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-01', 'livre'),
  ('d2000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-02', 'livre'),
  ('d2000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-03', 'livre'),
  ('d2000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-04', 'em_uso'),
  ('d2000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-05', 'livre'),
  ('d2000000-0000-4000-8000-000000000006', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-06', 'livre'),
  ('d2000000-0000-4000-8000-000000000007', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-07', 'em_uso'),
  ('d2000000-0000-4000-8000-000000000008', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-08', 'em_uso'),
  ('d2000000-0000-4000-8000-000000000009', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-09', 'em_uso'),
  ('d2000000-0000-4000-8000-000000000010', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-10', 'em_uso');

-- Fotos de avaria avulsa já enviadas pelo almoxarife (b…0002) ao Storage.
insert into storage.objects (bucket_id, name, owner, owner_id) values
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000011.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000012.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000013.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000014.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000015.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000005.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000006.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000007.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000008.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000009.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('avarias', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000010.jpg', 'b0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002');

-- Joaquim (seed) está com TF-09 e TF-10 (retirada manual), para testar a devolução com avaria.
insert into public.movimento (id, obra_id, tipo, pessoa_id, usuario_id, via) select
  'd3000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'retirada',
  (select id from public.pessoa where obra_id = 'a0000000-0000-4000-8000-000000000001' and nome = 'Joaquim Silva'),
  'b0000000-0000-4000-8000-000000000002', 'manual';
insert into public.movimento_item (movimento_id, obra_id, unidade_id, avariada) values
  ('d3000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000009', false),
  ('d3000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000010', false);
insert into public.posse (unidade_id, obra_id, pessoa_id, desde, via, movimento_retirada_id) select
  u.id, 'a0000000-0000-4000-8000-000000000001',
  (select id from public.pessoa where obra_id = 'a0000000-0000-4000-8000-000000000001' and nome = 'Joaquim Silva'),
  d.desde, 'manual', 'd3000000-0000-4000-8000-000000000001'
from (values
  ('d2000000-0000-4000-8000-000000000009'::uuid, '2026-12-01T08:00:00-03:00'::timestamptz),
  ('d2000000-0000-4000-8000-000000000010'::uuid, '2026-12-02T08:00:00-03:00'::timestamptz)
) d(uid, desde) join public.unidade u on u.id = d.uid;

-- Schema novo ------------------------------------------------------------------------
select has_column('public', 'avaria', 'gravidade', 'avaria.gravidade existe');
select col_is_null('public', 'avaria', 'movimento_id', 'avaria.movimento_id aceita null');
select has_column('public', 'unidade', 'avaria_em_uso', 'unidade.avaria_em_uso existe');
select has_table('public', 'baixa', 'tabela baixa existe');
select ok(
  (select relrowsecurity from pg_class where oid = 'public.baixa'::regclass),
  'baixa tem RLS ativa');

-- Defaults ---------------------------------------------------------------------------
insert into public.avaria (obra_id, unidade_id, movimento_id, motivo, foto_path) values
  ('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000001', null,
   'desgaste', 'a0000000-0000-4000-8000-000000000001/avulsa-test.jpg');
select is(
  (select gravidade::text from public.avaria where foto_path = 'a0000000-0000-4000-8000-000000000001/avulsa-test.jpg'),
  'tira_de_uso', 'gravidade default = tira_de_uso');
select is(
  (select avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000001'),
  false, 'unidade.avaria_em_uso default = false');

-- Uma baixa aberta por peça ----------------------------------------------------------
insert into public.baixa (obra_id, unidade_id, motivo, usuario_id) values
  ('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000001', 'sucata',
   'b0000000-0000-4000-8000-000000000001');
select throws_ok(
  $$ insert into public.baixa (obra_id, unidade_id, motivo, usuario_id)
     values ('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000001', 'venda',
             'b0000000-0000-4000-8000-000000000001') $$,
  '23505', null, 'índice único impede duas baixas abertas na mesma peça');

-- Task 2 · registrar_baixa / reativar_unidade ----------------------------------------
-- Engenheiro dá baixa numa peça livre (TF-02) e depois reativa.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

select lives_ok(
  $$ select public.registrar_baixa('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000002', 'fim_locacao'::public.motivo_baixa, 'devolvida à locadora') $$,
  'engenheiro dá baixa em peça livre');
select is(
  (select status::text from public.unidade where id = 'd2000000-0000-4000-8000-000000000002'),
  'baixada', 'peça fica baixada');
select is(
  (select count(*)::int from public.baixa
     where unidade_id = 'd2000000-0000-4000-8000-000000000002' and reativada_em is null),
  1, 'uma baixa aberta para a peça');

select lives_ok(
  $$ select public.reativar_unidade('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000002') $$,
  'engenheiro reativa a peça');
select is(
  (select status::text from public.unidade where id = 'd2000000-0000-4000-8000-000000000002'),
  'livre', 'peça volta a livre');
select ok(
  (select reativada_em is not null from public.baixa
     where unidade_id = 'd2000000-0000-4000-8000-000000000002' order by criada_em desc limit 1),
  'a baixa foi fechada ao reativar');

-- Almoxarife não dá baixa (só engenheiro).
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select throws_ok(
  $$ select public.registrar_baixa('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000003', 'venda'::public.motivo_baixa, null) $$,
  '42501', null, 'só o engenheiro dá baixa');

-- Engenheiro: não baixa peça que não está livre (TF-04 em_uso); não reativa peça livre (TF-03).
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
select throws_ok(
  $$ select public.registrar_baixa('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000004', 'sucata'::public.motivo_baixa, null) $$,
  'P0002', null, 'não dá baixa em peça que não está livre');
select throws_ok(
  $$ select public.reativar_unidade('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000003') $$,
  'P0002', null, 'só reativa peça baixada');

-- Task 3 · registrar_avaria (avulsa, com gravidade) ----------------------------------
-- Almoxarife registra avaria que continua em uso (TF-05 livre): peça segue livre, só marcada.
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select lives_ok(
  $$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000005', 'desgaste'::public.motivo_avaria, 'risco na carcaça',
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000005.jpg',
       'continua_em_uso'::public.gravidade_avaria) $$,
  'almoxarife registra avaria que continua em uso');
select is(
  (select status::text from public.unidade where id = 'd2000000-0000-4000-8000-000000000005'),
  'livre', 'peça continua livre');
select is(
  (select avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000005'),
  true, 'peça fica marcada com avaria em uso');
select is(
  (select gravidade::text from public.avaria
     where foto_path = 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000005.jpg'),
  'continua_em_uso', 'avaria gravada como continua_em_uso');

-- Avaria que tira de uso numa peça livre (TF-06): vai para manutenção.
select lives_ok(
  $$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000006', 'quebrada'::public.motivo_avaria, null,
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000006.jpg',
       'tira_de_uso'::public.gravidade_avaria) $$,
  'avaria que tira de uso em peça livre');
select is(
  (select status::text from public.unidade where id = 'd2000000-0000-4000-8000-000000000006'),
  'manutencao', 'peça vai para manutenção');
select is(
  (select avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000006'),
  false, 'peça em manutenção não fica marcada como em uso');

-- Avaria que continua em uso numa peça em uso (TF-07): status permanece em_uso.
select lives_ok(
  $$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000007', 'desgaste'::public.motivo_avaria, null,
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000007.jpg',
       'continua_em_uso'::public.gravidade_avaria) $$,
  'avaria que continua em uso numa peça em uso');
select is(
  (select status::text from public.unidade where id = 'd2000000-0000-4000-8000-000000000007'),
  'em_uso', 'peça em uso continua em uso');
select is(
  (select avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000007'),
  true, 'peça em uso fica marcada com avaria');

-- Não dá para tirar de uso uma peça que está com alguém (TF-08 em_uso): recusa.
select throws_ok(
  $$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000008', 'nao_liga'::public.motivo_avaria, null,
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000008.jpg',
       'tira_de_uso'::public.gravidade_avaria) $$,
  '22023', null, 'não tira de uso peça que está com alguém');

-- Consulta não registra avaria (sem permissão de lançar).
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000003","role":"authenticated"}', true);
select throws_ok(
  $$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000005', 'desgaste'::public.motivo_avaria, null,
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000005.jpg',
       'continua_em_uso'::public.gravidade_avaria) $$,
  '42501', null, 'consulta não registra avaria');

-- Foto ausente no Storage: recusa (RN-09).
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select throws_ok(
  $$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001',
       'd2000000-0000-4000-8000-000000000005', 'desgaste'::public.motivo_avaria, null,
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000099.jpg',
       'continua_em_uso'::public.gravidade_avaria) $$,
  'AL005', null, 'avaria sem foto válida é recusada');

-- Task 4 · registrar_devolucao respeita a gravidade ----------------------------------
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);

-- Devolução marcando avaria que continua em uso (pega a mais antiga: TF-09).
select lives_ok(
  $$ select public.registrar_devolucao(
       'a0000000-0000-4000-8000-000000000001',
       (select id from public.pessoa where obra_id = 'a0000000-0000-4000-8000-000000000001' and nome = 'Joaquim Silva'),
       null,
       jsonb_build_array(jsonb_build_object('tipo', 'f0000000-0000-4000-8000-0000000000b1', 'quantidade', '1',
         'avarias', jsonb_build_array(jsonb_build_object(
           'motivo', 'desgaste',
           'foto', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000009.jpg',
           'gravidade', 'continua_em_uso'))))) $$,
  'devolução com avaria que continua em uso');
select is(
  (select status::text from public.unidade where id = 'd2000000-0000-4000-8000-000000000009'),
  'livre', 'peça avariada que continua em uso volta a livre (não manutenção)');
select is(
  (select avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000009'),
  true, 'peça volta marcada com avaria em uso');
select is(
  (select gravidade::text from public.avaria
     where foto_path = 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000009.jpg'),
  'continua_em_uso', 'avaria da devolução gravada como continua_em_uso');

-- Devolução de avaria sem gravidade (legado): tira de uso, vai para manutenção (TF-10).
select lives_ok(
  $$ select public.registrar_devolucao(
       'a0000000-0000-4000-8000-000000000001',
       (select id from public.pessoa where obra_id = 'a0000000-0000-4000-8000-000000000001' and nome = 'Joaquim Silva'),
       null,
       jsonb_build_array(jsonb_build_object('tipo', 'f0000000-0000-4000-8000-0000000000b1', 'quantidade', '1',
         'avarias', jsonb_build_array(jsonb_build_object(
           'motivo', 'quebrada',
           'foto', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000010.jpg'))))) $$,
  'devolução com avaria sem gravidade (legado)');
select is(
  (select status::text from public.unidade where id = 'd2000000-0000-4000-8000-000000000010'),
  'manutencao', 'avaria sem gravidade tira de uso (manutenção)');
select is(
  (select gravidade::text from public.avaria
     where foto_path = 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000010.jpg'),
  'tira_de_uso', 'avaria sem gravidade grava tira_de_uso por padrão');

-- Trilha, conserto, estorno e retenção ----------------------------------------------
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select is((select detalhes from public.avaria where foto_path like '%000000000005.jpg'), 'risco na carcaça',
  'avaria avulsa grava os detalhes');
select throws_ok($q$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000005', 'desgaste'::public.motivo_avaria, repeat('x', 301),
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000011.jpg', 'continua_em_uso'::public.gravidade_avaria) $q$,
  '22023', null, 'detalhes com mais de 300 caracteres são recusados');
select throws_ok($q$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000006', 'desgaste'::public.motivo_avaria, null,
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000011.jpg', 'continua_em_uso'::public.gravidade_avaria) $q$,
  '22023', null, 'peça em manutenção não recebe avaria que continua em uso');
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000003","role":"authenticated"}', true);
select throws_ok($q$ select public.resolver_avaria('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000005') $q$,
  '42501', null, 'consulta não marca avaria como resolvida');
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select lives_ok($q$ select public.resolver_avaria('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000005') $q$,
  'quem lança marca a avaria como resolvida');
select results_eq($q$ select status::text, avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000005' $q$,
  $q$ values ('livre', false) $q$, 'peça resolvida perde a marca e continua livre');
select throws_ok($q$ select public.resolver_avaria('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000005') $q$,
  'P0002', null, 'peça sem marca não tem o que resolver');
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
select is((select count(*)::int from public.alteracao l join public.avaria a on a.id = l.registro_id
   where l.tabela = 'avaria' and l.campo = 'gravidade' and l.para = 'continua_em_uso' and a.foto_path like '%000000000005.jpg'
     and l.usuario_id = 'b0000000-0000-4000-8000-000000000002' and l.usuario_nome is not null),
  1, 'avaria avulsa deixa na trilha quem registrou');
select is((select count(*)::int from public.alteracao where registro_id = 'd2000000-0000-4000-8000-000000000005'
   and campo = 'avaria_em_uso' and de = 'true' and para = 'false' and usuario_nome is not null),
  1, 'resolver a avaria fica na trilha');
select is((select count(*)::int from public.alteracao where registro_id = 'd2000000-0000-4000-8000-000000000002'
   and campo = 'status' and usuario_nome is not null), 2, 'baixa e reativação gravam o nome de quem fez');
-- Estorno da devolução com avaria que continua em uso (TF-09).
select lives_ok($q$ select public.estornar_movimento('a0000000-0000-4000-8000-000000000001',
       (select m.id from public.movimento m join public.movimento_item i on i.movimento_id = m.id
         where i.unidade_id = 'd2000000-0000-4000-8000-000000000009' and m.tipo = 'devolucao' order by m.ordem desc limit 1), 'lançado errado') $q$,
  'estorna devolução com avaria que continua em uso');
select results_eq($q$ select status::text, avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000009' $q$,
  $q$ values ('em_uso', false) $q$, 'peça volta à pessoa sem a marca que a devolução criou');
-- Devolver em ordem não apaga a marca de uma avaria anterior.
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select lives_ok($q$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000009', 'desgaste'::public.motivo_avaria, null,
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000012.jpg', 'continua_em_uso'::public.gravidade_avaria) $q$,
  'marca a peça que está com a pessoa');
select lives_ok($q$ select public.registrar_devolucao('a0000000-0000-4000-8000-000000000001', (select id from public.pessoa where obra_id = 'a0000000-0000-4000-8000-000000000001' and nome = 'Joaquim Silva'), null,
       jsonb_build_array(jsonb_build_object('tipo', 'f0000000-0000-4000-8000-0000000000b1', 'quantidade', '1', 'avarias', '[]'::jsonb))) $q$,
  'devolve a peça marcada sem avaria nova');
select results_eq($q$ select status::text, avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000009' $q$,
  $q$ values ('livre', true) $q$, 'devolução em ordem preserva a marca');
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
select lives_ok($q$ select public.estornar_movimento('a0000000-0000-4000-8000-000000000001',
       (select m.id from public.movimento m join public.movimento_item i on i.movimento_id = m.id
         where i.unidade_id = 'd2000000-0000-4000-8000-000000000009' and m.tipo = 'devolucao' order by m.ordem desc limit 1), 'lançado errado') $q$,
  'estorna a devolução em ordem');
select results_eq($q$ select status::text, avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000009' $q$,
  $q$ values ('em_uso', true) $q$, 'estorno mantém a marca que já existia');
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select lives_ok($q$ select public.registrar_devolucao('a0000000-0000-4000-8000-000000000001', (select id from public.pessoa where obra_id = 'a0000000-0000-4000-8000-000000000001' and nome = 'Joaquim Silva'), null,
       jsonb_build_array(jsonb_build_object('tipo', 'f0000000-0000-4000-8000-0000000000b1', 'quantidade', '1', 'avarias', jsonb_build_array(jsonb_build_object('motivo', 'quebrada', 'foto', 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000013.jpg'))))) $q$,
  'devolve com avaria que tira de uso');
select results_eq($q$ select status::text, avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000009' $q$,
  $q$ values ('manutencao', false) $q$, 'ir para manutenção limpa a marca');
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
select lives_ok($q$ select public.estornar_movimento('a0000000-0000-4000-8000-000000000001',
       (select m.id from public.movimento m join public.movimento_item i on i.movimento_id = m.id
         where i.unidade_id = 'd2000000-0000-4000-8000-000000000009' and m.tipo = 'devolucao' order by m.ordem desc limit 1), 'lançado errado') $q$,
  'estorna a devolução com avaria que tira de uso');
select results_eq($q$ select status::text, avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000009' $q$,
  $q$ values ('em_uso', true) $q$, 'estorno devolve a marca que existia antes');
-- Peça que passou por manutenção ou baixa depois da devolução: não dá para estornar.
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select lives_ok($q$ select public.registrar_devolucao('a0000000-0000-4000-8000-000000000001', (select id from public.pessoa where obra_id = 'a0000000-0000-4000-8000-000000000001' and nome = 'Joaquim Silva'), null,
       jsonb_build_array(jsonb_build_object('tipo', 'f0000000-0000-4000-8000-0000000000b1', 'quantidade', '1', 'avarias', '[]'::jsonb))) $q$,
  'devolve de novo');
reset role;
insert into public.alteracao (obra_id, tabela, registro_id, campo, de, para, criado_em)
  values ('a0000000-0000-4000-8000-000000000001', 'unidade', 'd2000000-0000-4000-8000-000000000009', 'status', 'livre', 'manutencao', now() + interval '1 minute');
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
select throws_ok($q$ select public.estornar_movimento('a0000000-0000-4000-8000-000000000001',
       (select m.id from public.movimento m join public.movimento_item i on i.movimento_id = m.id
         where i.unidade_id = 'd2000000-0000-4000-8000-000000000009' and m.tipo = 'devolucao' order by m.ordem desc limit 1), 'lançado errado') $q$,
  'AL007', null, 'não estorna se a peça mudou de situação depois');
reset role;
-- Retenção (LGPD): a foto vence depois de resolvida; marca ainda aberta não vence.
update public.avaria set criado_em = now() - interval '10 years' where foto_path like '%000000000005.jpg' or foto_path like '%000000000007.jpg';
update public.alteracao set criado_em = now() - interval '9 years' where registro_id = 'd2000000-0000-4000-8000-000000000005' and campo = 'avaria_em_uso' and de = 'true';
select ok(exists (select 1 from public.fotos_vencidas(500) f where f like '%000000000005.jpg'), 'foto de avaria resolvida há muito tempo vence');
select ok(not exists (select 1 from public.fotos_vencidas(500) f where f like '%000000000007.jpg'), 'foto de avaria ainda aberta não vence');

-- Baixa por engano: reativar devolve também a marca de avaria (TF-03).
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select lives_ok($q$ select public.registrar_avaria('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000003', 'desgaste'::public.motivo_avaria, null,
       'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000014.jpg', 'continua_em_uso'::public.gravidade_avaria) $q$, 'marca a peça antes da baixa');
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
select lives_ok($q$ select public.registrar_baixa('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000003', 'venda'::public.motivo_baixa, null) $q$,
  'dá baixa por engano na peça marcada');
select lives_ok($q$ select public.reativar_unidade('a0000000-0000-4000-8000-000000000001', 'd2000000-0000-4000-8000-000000000003') $q$, 'reativa');
select is((select avaria_em_uso from public.unidade where id = 'd2000000-0000-4000-8000-000000000003'), true, 'reativar devolve a marca de avaria');
reset role;
update public.avaria set criado_em = now() - interval '10 years' where foto_path = 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000014.jpg';
update public.alteracao set criado_em = now() - interval '9 years' where registro_id = 'd2000000-0000-4000-8000-000000000003';
select ok(not exists (select 1 from public.fotos_vencidas(500) f where f = 'a0000000-0000-4000-8000-000000000001/e2000000-0000-4000-8000-000000000014.jpg'),
  'foto não vence enquanto a marca reativada está aberta');
-- Avaria que tirou de uso, devolução estornada e baixa de peça livre: a foto vence pela baixa.
insert into public.alteracao (obra_id, tabela, registro_id, campo, de, para, criado_em)
  values ('a0000000-0000-4000-8000-000000000001', 'unidade', 'd2000000-0000-4000-8000-000000000009', 'status', 'livre', 'baixada', now() - interval '9 years');
update public.avaria set criado_em = now() - interval '10 years' where foto_path like '%000000000013.jpg';
select ok(exists (select 1 from public.fotos_vencidas(500) f where f like '%000000000013.jpg'),
  'foto vence contando da baixa');

select * from finish();
rollback;
