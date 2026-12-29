-- M13+ · Baixa por peça e avaria com gravidade. Usa o seed.
begin;
select plan(8);

-- Fixture: tipo e 1 unidade livre na obra do seed ------------------------------------
insert into public.tipo_ferramenta (id, obra_id, nome, icone, prefixo, valor_reposicao) values
  ('f0000000-0000-4000-8000-0000000000b1', 'a0000000-0000-4000-8000-000000000001', 'Furadeira teste', 'furadeira', 'TF', 20000);
insert into public.unidade (id, obra_id, tipo_id, codigo) values
  ('d2000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-0000000000b1', 'TF-01');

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

select * from finish();
rollback;
