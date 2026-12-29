-- M13+ · Baixa por peça e avaria com gravidade. Usa o seed.
begin;
select plan(17);

-- Fixture: tipo e unidades na obra do seed --------------------------------------------
insert into public.tipo_ferramenta (id, obra_id, nome, icone, prefixo, valor_reposicao) values
  ('f0000000-0000-4000-8000-0000000000b1', 'a0000000-0000-4000-8000-000000000001', 'Furadeira teste', 'furadeira', 'TF', 20000);
insert into public.unidade (id, obra_id, tipo_id, codigo, status) values
  ('d2000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-01', 'livre'),
  ('d2000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-02', 'livre'),
  ('d2000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-03', 'livre'),
  ('d2000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-04', 'em_uso');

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

reset role;

select * from finish();
rollback;
