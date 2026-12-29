import { describe, expect, it } from 'vitest'
import { rotuloMotivoBaixa } from './baixa'

describe('rotuloMotivoBaixa', () => {
  it('traduz cada motivo de baixa', () => {
    expect(rotuloMotivoBaixa('devolucao_proprietario')).toBe('Devolvida ao proprietário')
    expect(rotuloMotivoBaixa('fim_locacao')).toBe('Fim de locação')
    expect(rotuloMotivoBaixa('perda_roubo')).toBe('Perda/roubo')
    expect(rotuloMotivoBaixa('venda')).toBe('Venda')
    expect(rotuloMotivoBaixa('sucata')).toBe('Sucata')
    expect(rotuloMotivoBaixa('outro')).toBe('Outro')
  })

  it('devolve o próprio valor quando não conhece', () => {
    expect(rotuloMotivoBaixa('xpto')).toBe('xpto')
  })
})
