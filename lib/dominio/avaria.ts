import { formatarData, formatarHora } from '@/lib/formatos/datas'
import { formatarBRL } from '@/lib/formatos/moeda'
import { rotuloMotivo } from './devolucao'

/** Gravidade da avaria: tira a peça de uso (vai p/ manutenção) ou a peça continua em uso. */
export const GRAVIDADES = [
  { valor: 'tira_de_uso', rotulo: 'Tira de uso' },
  { valor: 'continua_em_uso', rotulo: 'Continua em uso' },
] as const

export type GravidadeAvaria = (typeof GRAVIDADES)[number]['valor']

export function rotuloGravidade(gravidade: string): string {
  return GRAVIDADES.find((g) => g.valor === gravidade)?.rotulo ?? gravidade
}

/**
 * Indenização da avaria: o valor ajustado pelo engenheiro ou, sem ajuste, o de reposição.
 * Peça que continua em uso não precisa ser reposta: sem ajuste, não há cobrança.
 */
export function valorIndenizacao(a: {
  valorReposicao: number
  valorIndenizacao: number | null
  gravidade?: GravidadeAvaria
}): {
  centavos: number
  ajustado: boolean
} {
  return a.valorIndenizacao === null
    ? { centavos: a.gravidade === 'continua_em_uso' ? 0 : a.valorReposicao, ajustado: false }
    : { centavos: a.valorIndenizacao, ajustado: true }
}

export type DadosMensagemAvaria = {
  obra: string
  tipo: string
  codigo: string
  pessoa: string | null
  empresa: string | null
  /** Quando a avaria foi registrada. */
  quando: string
  motivo: string
  detalhes: string | null
  /** null = sem cobrança (a linha do valor não sai). */
  centavos: number | null
}

/**
 * Texto que acompanha a foto no compartilhar do celular (WhatsApp etc.): tudo o que o
 * encarregado precisa para conferir e descontar, em linhas curtas.
 */
export function textoMensagemAvaria(d: DadosMensagemAvaria): string {
  const quem = d.pessoa ? `${d.pessoa}${d.empresa ? ` (${d.empresa})` : ''}` : null
  return [
    `*Avaria de ferramenta — ${d.obra}*`,
    `Ferramenta: ${d.tipo} ${d.codigo}`,
    quem && `Devolvida por: ${quem}`,
    `Data: ${formatarData(d.quando)} às ${formatarHora(d.quando)}`,
    `Motivo: ${rotuloMotivo(d.motivo)}`,
    d.detalhes && `Detalhes: ${d.detalhes}`,
    d.centavos !== null && `Valor da indenização: ${formatarBRL(d.centavos)}`,
  ]
    .filter(Boolean)
    .join('\n')
}
