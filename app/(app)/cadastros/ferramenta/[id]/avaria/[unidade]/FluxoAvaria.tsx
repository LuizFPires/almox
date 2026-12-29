'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import {
  descartarFoto,
  FotoAvaria,
  type FotoFeita,
} from '@/app/(app)/pessoa/[id]/devolucao/FotoAvaria'
import { registrarAvaria } from '../../acoes'

type Props = {
  obraId: string
  autor: string
  tipo: { id: string; nome: string }
  peca: { id: string; codigo: string; emUso: boolean }
}

/** Foto, motivo e gravidade da avaria; ao gravar, volta para a ficha da ferramenta. */
export function FluxoAvaria({ obraId, autor, tipo, peca }: Props) {
  const router = useRouter()
  const [falha, setFalha] = useState<string | null>(null)
  const [gravando, iniciar] = useTransition()
  const ficha = `/cadastros/ferramenta/${tipo.id}`

  function gravar(f: FotoFeita) {
    setFalha(null)
    iniciar(async () => {
      try {
        const r = await registrarAvaria({
          tipoId: tipo.id,
          unidadeId: peca.id,
          motivo: f.motivo,
          detalhes: f.detalhes,
          foto: f.foto,
          gravidade: f.gravidade,
        })
        if (r.ok) {
          URL.revokeObjectURL(f.previa)
          router.replace(ficha)
          return
        }
        // O banco recusou: a foto enviada não vai ser usada (tentar de novo envia outra).
        descartarFoto(f)
        setFalha(r.erro ?? 'Não foi possível registrar a avaria. Tente de novo.')
      } catch {
        // Sem resposta: pode ter gravado. A foto fica (o banco apaga as não usadas em 24 h).
        URL.revokeObjectURL(f.previa)
        setFalha('Não deu para confirmar com o Almox. Confira a peça antes de tentar de novo.')
      }
    })
  }

  return (
    <FotoAvaria
      obraId={obraId}
      autor={autor}
      tipo={tipo.nome}
      qual={`· ${peca.codigo}`}
      aoVoltar={() => router.push(ficha)}
      aoUsar={gravar}
      soContinuaEmUso={peca.emUso}
      textoUsar="Registrar avaria"
      ocupado={gravando}
      falha={falha}
    />
  )
}
