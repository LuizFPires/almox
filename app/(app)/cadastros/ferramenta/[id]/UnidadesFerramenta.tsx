'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { Botao } from '@/components/Botao'
import { Cartao } from '@/components/Cartao'
import { ErroFormulario } from '@/components/Formulario'
import { CabecalhoGaveta, GavetaInferior } from '@/components/GavetaInferior'
import type { UnidadeFicha } from '@/lib/dados/ferramentas'
import { MOTIVOS_BAIXA, rotuloMotivoBaixa } from '@/lib/dominio/baixa'
import { formatarData } from '@/lib/formatos/datas'
import { darBaixa, reativar, resolverAvaria, type EstadoPeca } from './acoes'

const STATUS = { livre: 'livre', em_uso: 'em uso', manutencao: 'manutenção', baixada: 'baixada' }
const COR = {
  livre: 'bg-sucesso-claro text-sucesso',
  em_uso: 'bg-aviso-claro text-aviso',
  manutencao: 'bg-erro-claro text-erro',
  baixada: 'bg-sutil text-texto-2',
}

const LINK =
  'flex min-h-toque items-center justify-center rounded-botao border border-borda bg-cartao px-4 text-[15px] font-bold'

type Executar = (
  acao: (estado: EstadoPeca, form: FormData) => Promise<EstadoPeca>,
  form: FormData,
) => Promise<void>

function situacao(u: UnidadeFicha) {
  return `${STATUS[u.status]}${u.avariadaEmUso ? ' · com avaria' : ''}`
}

/** Peças do tipo: tocar numa abre o que dá para fazer com ela (baixa, avaria, reativar). */
export function UnidadesFerramenta({
  tipoId,
  unidades,
}: {
  tipoId: string
  unidades: UnidadeFicha[]
}) {
  const [aberta, setAberta] = useState<string | null>(null)
  // Guarda a última peça para o conteúdo não sumir enquanto a gaveta desce.
  const [ultima, setUltima] = useState<string | null>(null)
  const peca = unidades.find((u) => u.id === ultima)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | undefined>()

  /** Trava a gaveta durante o envio; fecha se deu certo, senão mostra o motivo nela. */
  const executar: Executar = async (acao, form) => {
    setErro(undefined)
    setEnviando(true)
    try {
      const r = await acao({}, form)
      if (r.ok) setAberta(null)
      else setErro(r.erro)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <Cartao className="flex flex-col gap-2.5">
        <p className="text-[13px] text-texto-2">Toque na peça para dar baixa ou anotar avaria.</p>
        <div className="flex flex-wrap gap-2">
          {unidades.map((u) => (
            <button
              key={u.id}
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setErro(undefined)
                setUltima(u.id)
                setAberta(u.id)
              }}
              className={`min-h-toque rounded-full px-3 font-mono text-[13px] ${COR[u.status]}`}
            >
              {u.codigo} · {situacao(u)}
            </button>
          ))}
        </div>
      </Cartao>
      <GavetaInferior
        aberta={aberta !== null}
        bloqueada={enviando}
        onFechar={() => setAberta(null)}
        titulo={peca ? `Peça ${peca.codigo}` : 'Peça'}
      >
        {peca && (
          // A chave zera o formulário ao trocar de peça ou quando a situação dela muda.
          <AcoesPeca
            key={`${peca.id}-${peca.status}-${peca.avariadaEmUso}`}
            tipoId={tipoId}
            peca={peca}
            fechar={() => setAberta(null)}
            executar={executar}
            enviando={enviando}
          />
        )}
        <ErroFormulario mensagem={erro} />
      </GavetaInferior>
    </>
  )
}

function AcoesPeca({
  tipoId,
  peca,
  fechar,
  executar,
  enviando,
}: {
  tipoId: string
  peca: UnidadeFicha
  fechar(): void
  executar: Executar
  enviando: boolean
}) {
  const [dandoBaixa, setDandoBaixa] = useState(false)
  const ids = (
    <>
      <input type="hidden" name="tipo" value={tipoId} />
      <input type="hidden" name="unidade" value={peca.id} />
    </>
  )

  return (
    <>
      <CabecalhoGaveta
        rotulo={situacao(peca)}
        nome={peca.codigo}
        onFechar={fechar}
        desativado={enviando}
      />
      {peca.status === 'baixada' && (
        <>
          <p className="text-[15px]">
            {peca.baixa ? (
              <>
                <b>{rotuloMotivoBaixa(peca.baixa.motivo)}</b> em {formatarData(peca.baixa.quando)}
                {peca.baixa.detalhes && ` · ${peca.baixa.detalhes}`}
              </>
            ) : (
              'Baixa dada na manutenção.'
            )}
          </p>
          <FormSimples
            acao={reativar}
            rotulo="Reativar"
            andamento="Reativando…"
            executar={executar}
          >
            {ids}
            <p className="text-sm text-texto-2">
              Deu baixa por engano? A peça volta ao estoque como livre.
            </p>
          </FormSimples>
        </>
      )}
      {peca.status === 'manutencao' && (
        <>
          <p className="text-[15px] text-texto-2">
            Está em manutenção. O conserto e a baixa são feitos na tela de manutenção.
          </p>
          <Link href="/manutencao" onClick={fechar} className={LINK}>
            Abrir manutenção
          </Link>
        </>
      )}
      {(peca.status === 'livre' || peca.status === 'em_uso') && !dandoBaixa && (
        <>
          <Link
            href={`/cadastros/ferramenta/${tipoId}/avaria/${peca.id}`}
            onClick={fechar}
            className={LINK}
          >
            Registrar avaria
          </Link>
          {peca.avariadaEmUso && (
            <FormSimples
              acao={resolverAvaria}
              rotulo="Avaria resolvida"
              andamento="Salvando…"
              executar={executar}
            >
              {ids}
            </FormSimples>
          )}
          {peca.status === 'livre' ? (
            <Botao variante="perigo" larguraTotal onClick={() => setDandoBaixa(true)}>
              Dar baixa
            </Botao>
          ) : (
            <p className="text-sm text-texto-2">
              Está com alguém: para dar baixa, registre antes a devolução.
            </p>
          )}
        </>
      )}
      {peca.status === 'livre' && dandoBaixa && (
        <FormBaixa executar={executar} cancelar={() => setDandoBaixa(false)}>
          {ids}
        </FormBaixa>
      )}
      {peca.ultimaAvariaId && (
        <Link
          href={`/avaria/${peca.ultimaAvariaId}`}
          onClick={fechar}
          className="flex min-h-toque items-center justify-center text-sm font-bold underline"
        >
          Ver última avaria
        </Link>
      )}
    </>
  )
}

function FormSimples({
  acao,
  rotulo,
  andamento,
  executar,
  children,
}: {
  acao: (estado: EstadoPeca, form: FormData) => Promise<EstadoPeca>
  rotulo: string
  andamento: string
  executar: Executar
  children: React.ReactNode
}) {
  const [, enviar, salvando] = useActionState(
    (_: null, form: FormData) => executar(acao, form).then(() => null),
    null,
  )
  return (
    <form action={enviar} className="flex flex-col gap-2">
      {children}
      <Botao type="submit" variante="sucesso" larguraTotal disabled={salvando}>
        {salvando ? andamento : rotulo}
      </Botao>
    </form>
  )
}

function FormBaixa({
  executar,
  cancelar,
  children,
}: {
  executar: Executar
  cancelar(): void
  children: React.ReactNode
}) {
  const [, enviar, salvando] = useActionState(
    (_: null, form: FormData) => executar(darBaixa, form).then(() => null),
    null,
  )
  const [motivo, setMotivo] = useState<string | null>(null)
  const [detalhes, setDetalhes] = useState('')
  return (
    <form action={enviar} className="flex flex-col gap-3">
      {children}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-bold tracking-[1.2px] text-texto-2">
          POR QUE SAIU DA OBRA?
        </legend>
        <div className="flex flex-wrap gap-2">
          {MOTIVOS_BAIXA.map((m) => (
            <label
              key={m.valor}
              className={`flex min-h-toque cursor-pointer items-center rounded-full border-2 px-4 text-[15px] font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-foco ${
                motivo === m.valor ? 'border-escuro bg-sutil' : 'border-borda bg-cartao'
              }`}
            >
              <input
                type="radio"
                name="motivo"
                value={m.valor}
                checked={motivo === m.valor}
                onChange={() => setMotivo(m.valor)}
                className="sr-only"
              />
              {m.rotulo}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Detalhes (opcional)
        <textarea
          name="detalhes"
          value={detalhes}
          onChange={(e) => setDetalhes(e.target.value)}
          maxLength={300}
          rows={2}
          className="rounded-botao border border-borda bg-cartao px-3 py-2.5 text-base font-normal"
        />
      </label>
      <p className="text-sm text-texto-2">
        A peça sai do estoque da obra. O histórico dela continua guardado.
      </p>
      <Botao type="submit" variante="perigo" larguraTotal disabled={!motivo || salvando}>
        {salvando ? 'Dando baixa…' : motivo ? 'Confirmar baixa' : 'Escolha o motivo'}
      </Botao>
      <Botao variante="secundaria" larguraTotal onClick={cancelar} disabled={salvando}>
        Cancelar
      </Botao>
    </form>
  )
}
