'use server'

import { revalidatePath } from 'next/cache'
import { exigirEngenheiro } from '@/lib/acesso'
import { GRAVIDADES, type GravidadeAvaria } from '@/lib/dominio/avaria'
import { MOTIVOS_BAIXA } from '@/lib/dominio/baixa'
import { MOTIVOS, type Motivo } from '@/lib/dominio/devolucao'

export type EstadoPeca = { erro?: string; ok?: boolean }

const MUDOU = 'A situação da peça mudou. Confira de novo.'

/** Telas que contam ou mostram a peça. */
function revalidar(tipoId: string) {
  for (const caminho of [
    '/estoque',
    '/inicio',
    '/manutencao',
    '/lista',
    '/cadastros/ferramentas',
  ]) {
    revalidatePath(caminho)
  }
  revalidatePath(`/cadastros/ferramenta/${tipoId}`)
}

function mensagem(codigo: string | undefined, padrao: string) {
  if (codigo === '42501') return 'Só o engenheiro da obra pode fazer isso.'
  if (codigo === 'P0002') return MUDOU
  return padrao
}

/** Peça que mudou em outro celular: atualiza a ficha junto com a mensagem. */
function falhou(form: FormData, codigo: string | undefined, padrao: string): EstadoPeca {
  if (codigo === 'P0002') revalidar(String(form.get('tipo') ?? ''))
  return { erro: mensagem(codigo, padrao) }
}

/** Dar baixa: a peça livre sai do estoque da obra (por peça, com motivo). */
export async function darBaixa(_: EstadoPeca, form: FormData): Promise<EstadoPeca> {
  const { supabase, obraId } = await exigirEngenheiro()
  const motivo = MOTIVOS_BAIXA.find((m) => m.valor === form.get('motivo'))?.valor
  if (!motivo) return { erro: 'Escolha o motivo da baixa.' }
  const { error } = await supabase.rpc('registrar_baixa', {
    p_obra: obraId,
    p_unidade: String(form.get('unidade') ?? ''),
    p_motivo: motivo,
    p_detalhes: String(form.get('detalhes') ?? '').slice(0, 300),
  })
  if (error) return falhou(form, error.code, 'Não foi possível dar baixa. Tente de novo.')
  revalidar(String(form.get('tipo') ?? ''))
  return { ok: true }
}

/** Desfaz a baixa: a peça volta ao estoque como livre. */
export async function reativar(_: EstadoPeca, form: FormData): Promise<EstadoPeca> {
  const { supabase, obraId } = await exigirEngenheiro()
  const { error } = await supabase.rpc('reativar_unidade', {
    p_obra: obraId,
    p_unidade: String(form.get('unidade') ?? ''),
  })
  if (error) return falhou(form, error.code, 'Não foi possível reativar. Tente de novo.')
  revalidar(String(form.get('tipo') ?? ''))
  return { ok: true }
}

/** A avaria que não tirava a peça de uso foi consertada: tira a marca. */
export async function resolverAvaria(_: EstadoPeca, form: FormData): Promise<EstadoPeca> {
  const { supabase, obraId } = await exigirEngenheiro()
  const { error } = await supabase.rpc('resolver_avaria', {
    p_obra: obraId,
    p_unidade: String(form.get('unidade') ?? ''),
  })
  if (error) return falhou(form, error.code, 'Não foi possível salvar. Tente de novo.')
  revalidar(String(form.get('tipo') ?? ''))
  return { ok: true }
}

export type PedidoAvaria = {
  tipoId: string
  unidadeId: string
  motivo: Motivo
  detalhes?: string
  foto: string
  gravidade: GravidadeAvaria
}

/** Avaria fora da devolução: foto e motivo obrigatórios (RN-09), conferidos no banco. */
export async function registrarAvaria(pedido: PedidoAvaria): Promise<EstadoPeca> {
  const { supabase, obraId } = await exigirEngenheiro()
  const motivo = MOTIVOS.find((m) => m.valor === pedido.motivo)?.valor
  const gravidade = GRAVIDADES.find((g) => g.valor === pedido.gravidade)?.valor
  if (!motivo || !gravidade) return { erro: 'Escolha o problema e se a peça continua em uso.' }
  const { error } = await supabase.rpc('registrar_avaria', {
    p_obra: obraId,
    p_unidade: pedido.unidadeId,
    p_motivo: motivo,
    p_detalhes: pedido.detalhes ?? '',
    p_foto: pedido.foto,
    p_gravidade: gravidade,
  })
  if (error) {
    if (error.code === 'P0002' || error.code === '22023') revalidar(pedido.tipoId)
    return {
      erro:
        error.code === 'AL005' || error.code === '22023'
          ? error.message
          : mensagem(error.code, 'Não foi possível registrar a avaria. Tente de novo.'),
    }
  }
  revalidar(pedido.tipoId)
  return { ok: true }
}
