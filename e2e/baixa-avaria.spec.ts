import { readFileSync } from 'node:fs'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { ambiente, entrarComo, SENHA_SEED, semSeed, USUARIOS } from './apoio'

const OBRA = 'a0000000-0000-4000-8000-000000000001'
const FOTO = {
  name: 'avaria.png',
  mimeType: 'image/png',
  buffer: readFileSync('public/icones/icone-512.png'),
}

/** API com o login de um perfil do seed; falha com a mensagem do banco. */
async function api(request: APIRequestContext, perfil: keyof typeof USUARIOS) {
  const { url, chave } = ambiente()
  const login = await request.post(`${url}/auth/v1/token?grant_type=password`, {
    headers: { apikey: chave },
    data: { email: USUARIOS[perfil], password: SENHA_SEED },
  })
  const jwt = ((await login.json()) as { access_token: string }).access_token
  const headers = { apikey: chave, Authorization: `Bearer ${jwt}`, Prefer: 'return=representation' }
  const ler = async <T>(r: Awaited<ReturnType<APIRequestContext['get']>>) => {
    expect(r.ok(), await r.text()).toBeTruthy()
    const texto = await r.text()
    return (texto ? JSON.parse(texto) : null) as T
  }
  return {
    get: async <T>(caminho: string) =>
      ler<T>(await request.get(`${url}/rest/v1/${caminho}`, { headers })),
    post: async <T>(caminho: string, data: unknown) =>
      ler<T>(await request.post(`${url}/rest/v1/${caminho}`, { headers, data })),
  }
}

/** Tipo novo, só deste teste, com N peças livres. */
async function criarFerramenta(request: APIRequestContext, nome: string, unidades: number) {
  const eng = await api(request, 'engenheiro')
  const prefixo = Array.from({ length: 4 }, () =>
    String.fromCharCode(65 + Math.floor(Math.random() * 26)),
  ).join('')
  const [tipo] = await eng.post<{ id: string }[]>('tipo_ferramenta', {
    obra_id: OBRA,
    nome,
    icone: 'furadeira',
    prefixo,
    valor_reposicao: 30000,
  })
  await eng.post('rpc/adicionar_unidades', { p_tipo: tipo?.id, p_quantidade: unidades })
  return { tipo: tipo?.id ?? '', prefixo, eng }
}

async function fotografar(page: Page, gravidade: 'Tira de uso' | 'Continua em uso') {
  await page.getByLabel(/Fotografar a avaria da/).setInputFiles(FOTO)
  await page.getByText('Desgaste', { exact: true }).click()
  // Vem em "Tira de uso"; o rodapé mostra a escolha mesmo com as opções fora da tela.
  await expect(page.getByText('Desgaste · Tira de uso')).toBeVisible()
  await page.getByText(gravidade, { exact: true }).click()
  await expect(page.getByText(`Desgaste · ${gravidade}`)).toBeVisible()
}

test.describe('baixa por peça e avaria que continua em uso', () => {
  test.skip(({ isMobile }) => !isMobile, 'telas do celular')
  test.skip(semSeed, 'precisa do seed')

  test('dar baixa tira a peça do estoque; reativar devolve', async ({ page, request }, info) => {
    const nome = `Baixa ${info.project.name}-${Date.now() % 100000}`
    const { tipo, prefixo } = await criarFerramenta(request, nome, 2)
    await entrarComo(page, 'engenheiro', '/inicio')
    await page.goto(`/cadastros/ferramenta/${tipo}`)
    await expect(page.getByText(/^2 unidades/)).toBeVisible()

    await page.getByRole('button', { name: `${prefixo}-01 · livre` }).click()
    const gaveta = page.getByRole('dialog')
    await gaveta.getByRole('button', { name: 'Dar baixa' }).click()
    await expect(gaveta.getByRole('button', { name: 'Escolha o motivo' })).toBeDisabled()
    await gaveta.getByText('Fim de locação', { exact: true }).click()
    await gaveta.getByLabel('Detalhes (opcional)').fill('Contrato encerrado')
    await gaveta.getByRole('button', { name: 'Confirmar baixa' }).click()
    await expect(page.getByText(/^1 unidade ·/)).toBeVisible()

    await page.goto('/estoque')
    await expect(page.getByRole('button', { name: new RegExp(nome) })).toContainText('/1')

    await page.goto(`/cadastros/ferramenta/${tipo}`)
    await page.getByRole('button', { name: `${prefixo}-01 · baixada` }).click()
    await expect(gaveta.getByText('Fim de locação')).toBeVisible()
    await expect(gaveta.getByText(/Contrato encerrado/)).toBeVisible()
    await gaveta.getByRole('button', { name: 'Reativar' }).click()
    await expect(page.getByText(/^2 unidades/)).toBeVisible()
  })

  test('peça que mudou em outro celular: avisa e atualiza a ficha', async ({
    page,
    request,
  }, info) => {
    const nome = `Mudou ${info.project.name}-${Date.now() % 100000}`
    const { tipo, prefixo, eng } = await criarFerramenta(request, nome, 1)
    await entrarComo(page, 'engenheiro', '/inicio')
    await page.goto(`/cadastros/ferramenta/${tipo}`)
    await page.getByRole('button', { name: `${prefixo}-01 · livre` }).click()
    const gaveta = page.getByRole('dialog')
    await gaveta.getByRole('button', { name: 'Dar baixa' }).click()
    await gaveta.getByText('Venda', { exact: true }).click()
    const [u] = await eng.get<{ id: string }[]>(`unidade?select=id&tipo_id=eq.${tipo}`)
    await eng.post('rpc/registrar_baixa', {
      p_obra: OBRA,
      p_unidade: u?.id,
      p_motivo: 'sucata',
      p_detalhes: '',
    })
    await gaveta.getByRole('button', { name: 'Confirmar baixa' }).click()
    await expect(gaveta.getByRole('alert')).toHaveText(/A situação da peça mudou/)
    await expect(gaveta.getByText('Sucata')).toBeVisible()
    await expect(gaveta.getByRole('button', { name: 'Reativar' })).toBeVisible()
  })

  test('avaria avulsa: continua em uso só marca; depois é resolvida', async ({
    page,
    request,
  }, info) => {
    const nome = `Marca ${info.project.name}-${Date.now() % 100000}`
    const { tipo, prefixo } = await criarFerramenta(request, nome, 1)
    await entrarComo(page, 'engenheiro', '/inicio')
    await page.goto(`/cadastros/ferramenta/${tipo}`)
    await page.getByRole('button', { name: `${prefixo}-01 · livre` }).click()
    await page.getByRole('dialog').getByRole('link', { name: 'Registrar avaria' }).click()
    await fotografar(page, 'Continua em uso')
    await page.getByRole('button', { name: 'Registrar avaria' }).click()
    const peca = page.getByRole('button', { name: `${prefixo}-01 · livre · com avaria` })
    await expect(peca).toBeVisible({ timeout: 15_000 })

    await peca.click()
    await page.getByRole('link', { name: 'Ver última avaria' }).click()
    await expect(page.getByText('Sem cobrança: a peça continua em uso')).toBeVisible()
    await expect(page.getByText('Registrada fora da devolução')).toBeVisible()

    await page.goto('/estoque')
    const cartao = page.getByRole('button', { name: new RegExp(nome) })
    await expect(cartao).toContainText('1 com avaria')
    await cartao.click()
    await expect(page.getByText(`${prefixo}-01 · no almoxarifado`)).toBeVisible()

    await page.goto(`/cadastros/ferramenta/${tipo}`)
    await peca.click()
    await page.getByRole('button', { name: 'Avaria resolvida' }).click()
    await expect(
      page.getByRole('button', { name: `${prefixo}-01 · livre`, exact: true }),
    ).toBeVisible()
  })

  test('avaria avulsa que tira de uso vai para manutenção e para a aba Avarias', async ({
    page,
    request,
  }, info) => {
    const nome = `Tira ${info.project.name}-${Date.now() % 100000}`
    const { tipo, prefixo } = await criarFerramenta(request, nome, 1)
    await entrarComo(page, 'engenheiro', '/inicio')
    await page.goto(`/cadastros/ferramenta/${tipo}`)
    await page.getByRole('button', { name: `${prefixo}-01 · livre` }).click()
    await page.getByRole('dialog').getByRole('link', { name: 'Registrar avaria' }).click()
    await fotografar(page, 'Tira de uso')
    await page.getByRole('button', { name: 'Registrar avaria' }).click()
    await expect(page.getByRole('button', { name: `${prefixo}-01 · manutenção` })).toBeVisible({
      timeout: 15_000,
    })
    await page.goto('/lista?aba=avarias')
    await expect(
      page.getByRole('region', { name: 'Fora da devolução' }).getByText(`${prefixo}-01`),
    ).toBeVisible()
  })

  test('devolução com avaria que continua em uso volta ao estoque marcada', async ({
    page,
    request,
  }, info) => {
    const nome = `Volta ${info.project.name}-${Date.now() % 100000}`
    const { tipo, eng } = await criarFerramenta(request, nome, 1)
    // Uma pessoa por projeto, para os dois celulares não mexerem na mesma ficha.
    const quem = info.project.name === 'iphone' ? 'Tiago Ramos' : 'Sandro Melo'
    const [p] = await eng.get<{ id: string }[]>(
      `pessoa?select=id&obra_id=eq.${OBRA}&nome=eq.${encodeURIComponent(quem)}`,
    )
    const alm = await api(request, 'almoxarife')
    await alm.post('rpc/registrar_retirada', {
      p_obra: OBRA,
      p_pessoa: p?.id,
      p_identificacao: null,
      p_itens: [{ tipo, quantidade: 1 }],
      p_confirmado: true,
    })

    await entrarComo(page, 'almoxarife', '/inicio')
    await page.goto(`/pessoa/${p?.id}/devolucao`)
    const cartao = page.getByRole('region', { name: nome })
    await cartao.getByRole('button', { name: `Devolver mais uma ${nome}` }).click()
    await cartao.getByRole('button', { name: `Mais uma: avariadas ${nome}` }).click()
    await cartao.getByRole('button', { name: 'Fotografar a avaria' }).click()
    await fotografar(page, 'Continua em uso')
    await page.getByRole('button', { name: 'Usar esta foto' }).click()
    await expect(cartao.getByText('Continua em uso')).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Registrar devolução (1 item)' }).click()
    await expect(page.getByText('avariada · continua em uso')).toBeVisible()

    const [u] = await eng.get<{ status: string; avaria_em_uso: boolean }[]>(
      `unidade?select=status,avaria_em_uso&tipo_id=eq.${tipo}`,
    )
    expect(u).toEqual({ status: 'livre', avaria_em_uso: true })
  })
})
