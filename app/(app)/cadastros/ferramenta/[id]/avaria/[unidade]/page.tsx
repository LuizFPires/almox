import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { NovaVisita } from '@/components/NovaVisita'
import { buscarTipo } from '@/lib/dados/ferramentas'
import { rotuloPerfil } from '@/lib/dominio/permissoes'
import { obterSessao } from '@/lib/sessao'
import { FluxoAvaria } from './FluxoAvaria'

export const metadata: Metadata = { title: 'Registrar avaria · Almox' }

/** Avaria fora da devolução, numa peça livre ou que está com alguém. */
export default async function PaginaRegistrarAvaria({
  params,
}: PageProps<'/cadastros/ferramenta/[id]/avaria/[unidade]'>) {
  const { id, unidade } = await params
  const { obraAtual, usuario } = await obterSessao()
  const tipo = await buscarTipo(obraAtual.id, id)
  const peca = tipo?.unidades.find((u) => u.id === unidade)
  if (!tipo || !peca) notFound()
  if (peca.status !== 'livre' && peca.status !== 'em_uso') redirect(`/cadastros/ferramenta/${id}`)

  return (
    <NovaVisita>
      <FluxoAvaria
        obraId={obraAtual.id}
        autor={`${usuario.nome} (${rotuloPerfil(obraAtual.perfil).toLowerCase()})`}
        tipo={{ id: tipo.id, nome: tipo.nome }}
        peca={{ id: peca.id, codigo: peca.codigo, emUso: peca.status === 'em_uso' }}
      />
    </NovaVisita>
  )
}
