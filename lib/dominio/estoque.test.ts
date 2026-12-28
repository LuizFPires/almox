import { describe, expect, it } from 'vitest'
import { resumirEstoque, type TipoEstoque, type PosseVisivel } from './estoque'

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
    expect(tipos[0].avariadasEmUso).toBe(1)
  })

  it('peça em uso com avaria em uso marca a linha da pessoa', () => {
    const { tipos } = resumirEstoque(
      tipo([{ id: 'u1', codigo: 'FU-01', status: 'em_uso', avariadaEmUso: true }]),
      [{ unidadeId: 'u1', pessoa: 'ZÉ', desde: '2026-12-28T08:00:00-03:00' }],
      AGORA,
    )
    const linha = tipos[0].linhas[0]
    expect(linha.tipo).toBe('pessoa')
    if (linha.tipo === 'pessoa') expect(linha.avariadaEmUso).toBe(true)
    expect(tipos[0].noCanteiro).toBe(1)
    expect(tipos[0].avariadasEmUso).toBe(1)
  })

  it('peça baixada fica fora de tudo, inclusive da contagem de avaria em uso', () => {
    const { totais, tipos } = resumirEstoque(
      tipo([{ id: 'u1', codigo: 'FU-01', status: 'baixada', avariadaEmUso: true }]),
      [],
      AGORA,
    )
    expect(totais.total).toBe(0)
    expect(totais.livres).toBe(0)
    expect(tipos[0].avariadasEmUso).toBe(0)
  })
})
