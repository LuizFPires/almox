/** Motivos de baixa de uma peça (sai do estoque da obra). Baixa é por peça, nunca geral. */
export const MOTIVOS_BAIXA = [
  { valor: 'devolucao_proprietario', rotulo: 'Devolvida ao proprietário' },
  { valor: 'fim_locacao', rotulo: 'Fim de locação' },
  { valor: 'perda_roubo', rotulo: 'Perda/roubo' },
  { valor: 'venda', rotulo: 'Venda' },
  { valor: 'sucata', rotulo: 'Sucata' },
  { valor: 'outro', rotulo: 'Outro' },
] as const

export type MotivoBaixa = (typeof MOTIVOS_BAIXA)[number]['valor']

export function rotuloMotivoBaixa(motivo: string): string {
  return MOTIVOS_BAIXA.find((m) => m.valor === motivo)?.rotulo ?? motivo
}
