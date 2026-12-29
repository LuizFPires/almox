import { describe, expect, it } from 'vitest'
import { rotuloGravidade, textoMensagemAvaria, valorIndenizacao } from './avaria'

describe('rotuloGravidade', () => {
  it('traduz a gravidade da avaria', () => {
    expect(rotuloGravidade('tira_de_uso')).toBe('Tira de uso')
    expect(rotuloGravidade('continua_em_uso')).toBe('Continua em uso')
  })

  it('devolve o próprio valor quando não conhece', () => {
    expect(rotuloGravidade('xpto')).toBe('xpto')
  })
})

describe('valorIndenizacao', () => {
  it('sem ajuste, vale a reposição', () => {
    expect(valorIndenizacao({ valorReposicao: 289000, valorIndenizacao: null })).toEqual({
      centavos: 289000,
      ajustado: false,
    })
  })

  it('com ajuste do engenheiro, vale o ajustado (inclusive zero)', () => {
    expect(valorIndenizacao({ valorReposicao: 289000, valorIndenizacao: 15000 })).toEqual({
      centavos: 15000,
      ajustado: true,
    })
    expect(valorIndenizacao({ valorReposicao: 289000, valorIndenizacao: 0 }).centavos).toBe(0)
  })

  it('avaria que continua em uso não cobra a reposição, só o que o engenheiro ajustar', () => {
    const a = { valorReposicao: 289000, gravidade: 'continua_em_uso' as const }
    expect(valorIndenizacao({ ...a, valorIndenizacao: null })).toEqual({
      centavos: 0,
      ajustado: false,
    })
    expect(valorIndenizacao({ ...a, valorIndenizacao: 5000 })).toEqual({
      centavos: 5000,
      ajustado: true,
    })
  })
})

describe('textoMensagemAvaria', () => {
  const base = {
    obra: 'Obra Demonstração',
    tipo: 'Martelete',
    codigo: 'MT-03',
    pessoa: 'Gilberto Alves',
    empresa: 'Armação Teixeira',
    // 13/10/2026 17:32 UTC = 14:32 em São Paulo
    quando: '2026-10-13T17:32:00Z',
    motivo: 'quebrada',
    detalhes: 'Ponteira empenada',
    centavos: 289000,
  }

  it('leva ferramenta, quem, data e hora em São Paulo, motivo, detalhes e valor', () => {
    expect(textoMensagemAvaria(base)).toBe(
      [
        '*Avaria de ferramenta — Obra Demonstração*',
        'Ferramenta: Martelete MT-03',
        'Devolvida por: Gilberto Alves (Armação Teixeira)',
        'Data: 13/10/2026 às 14:32',
        'Motivo: Quebrada',
        'Detalhes: Ponteira empenada',
        'Valor da indenização: R$ 2.890,00',
      ].join('\n'),
    )
  })

  it('sem cobrança, não fala em indenização', () => {
    expect(textoMensagemAvaria({ ...base, centavos: null })).not.toContain('indenização')
  })

  it('sem detalhes nem pessoa, não deixa linha vazia', () => {
    const texto = textoMensagemAvaria({ ...base, detalhes: null, pessoa: null })
    expect(texto).not.toContain('Detalhes')
    expect(texto).not.toContain('Devolvida por')
    expect(texto.split('\n')).toHaveLength(5)
  })
})
