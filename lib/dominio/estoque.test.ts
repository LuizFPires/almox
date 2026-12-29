import { describe, expect, it } from 'vitest'
import { resumirEstoque, subtituloTipo, unidadesAtivas, type TipoEstoque } from './estoque'

const AGORA = new Date('2026-12-28T12:00:00-03:00')

function tipo(unidades: TipoEstoque['unidades']): TipoEstoque[] {
  return [{ id: 't1', nome: 'Furadeira', icone: 'furadeira', unidades }]
}

describe('resumirEstoque · avaria que continua em uso', () => {
  it('peça livre com avaria em uso continua contando como livre e é marcada', () => {
    const { totais, tipos } = resumirEstoque(
      tipo([
        { id: 'u1', codigo: 'FU-01', status: 'livre', avariadaEmUso: true },
        { id: 'u2', codigo: 'FU-02', status: 'livre' },
      ]),
      [],
      AGORA,
    )
    expect(totais.livres).toBe(2)
    expect(totais.total).toBe(2)
    expect(tipos[0]!.avariadasEmUso).toBe(1)
  })

  it('peça em uso com avaria em uso marca a linha da pessoa', () => {
    const { tipos } = resumirEstoque(
      tipo([{ id: 'u1', codigo: 'FU-01', status: 'em_uso', avariadaEmUso: true }]),
      [{ unidadeId: 'u1', pessoa: 'ZÉ', desde: '2026-12-28T08:00:00-03:00' }],
      AGORA,
    )
    const linha = tipos[0]!.linhas[0]
    expect(linha).toMatchObject({ tipo: 'pessoa', avariadaEmUso: true })
    expect(tipos[0]!.noCanteiro).toBe(1)
    expect(tipos[0]!.avariadasEmUso).toBe(1)
  })

  it('peça baixada fica fora de tudo, inclusive da contagem de avaria em uso', () => {
    const { totais, tipos } = resumirEstoque(
      tipo([{ id: 'u1', codigo: 'FU-01', status: 'baixada', avariadaEmUso: true }]),
      [],
      AGORA,
    )
    expect(totais.total).toBe(0)
    expect(totais.livres).toBe(0)
    expect(tipos[0]!.avariadasEmUso).toBe(0)
  })

  it('subtítulo do tipo avisa quantas estão com avaria', () => {
    const { tipos } = resumirEstoque(
      tipo([{ id: 'u1', codigo: 'FU-01', status: 'livre', avariadaEmUso: true }]),
      [],
      AGORA,
    )
    expect(subtituloTipo(tipos[0]!)).toBe('0 no canteiro · 1 com avaria · toque para ver com quem')
    expect(tipos[0]!.linhas).toEqual([{ tipo: 'livre_avariada', codigo: 'FU-01' }])
  })

  it('peça baixada não entra na conta de unidades do cadastro', () => {
    expect(
      unidadesAtivas([{ status: 'livre' }, { status: 'baixada' }, { status: 'manutencao' }]),
    ).toHaveLength(2)
  })
})
