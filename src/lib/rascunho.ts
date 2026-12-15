// APRESENTAÇÃO — o anúncio escrito antes da conta, guardado num cookie deste navegador (feature 032: RN-332, RN-333; ADR-33).
// Só o formato e o caminho; gravar e ler o cookie fica em `rascunho-cookie.ts`, que só roda no servidor.

import { z } from "zod"
import type { RascunhoDoAnuncio } from "@/application/use-cases/anuncios/rascunho"
import { ALINHAMENTOS, ESTILOS_DE_TITULO, LIMITES_DO_ANUNCIO, MOLDURAS } from "@/domain/anuncio/anuncio"
import type { Perfil } from "@/domain/usuario/usuario"

export const COOKIE_DO_RASCUNHO = "cdb_rascunho"

/** RN-332: o anúncio guardado vale por 3 dias; as fotos escolhidas, o mesmo (RN-363). */
export { DIAS_DO_RASCUNHO } from "@/domain/anuncio/passos"

/** RF-332: depois da conta, a pessoa volta ao anúncio preenchido. */
export const NOVO_COM_RASCUNHO = "/minha-conta/anuncios/novo?rascunho=1"

const umaChaveDe = (lista: Record<string, unknown>) => z.string().refine((v) => Object.hasOwn(lista, v))

/** O que entra no cookie: só o anúncio e as escolhas, nada da pessoa (RN-332). A versão permite mudar o formato depois. */
const FORMATO = z.object({
  v: z.literal(1),
  categoriaId: z.string().max(60),
  uf: z.string().max(2),
  cidadeCodigo: z.number().int(),
  titulo: z.string().max(LIMITES_DO_ANUNCIO.tituloMax),
  texto: z.string().max(LIMITES_DO_ANUNCIO.textoMax),
  precoCentavos: z.number().int().nullable(),
  estilo: z.object({
    moldura: umaChaveDe(MOLDURAS),
    estiloTitulo: umaChaveDe(ESTILOS_DE_TITULO),
    alinhamento: umaChaveDe(ALINHAMENTOS),
    estrelas: z.boolean(),
  }),
  planoCodigo: z.string().max(20),
  dias: z.number().int(),
})

export function codificarRascunho(rascunho: RascunhoDoAnuncio): string {
  const { categoriaId, uf, cidadeCodigo, titulo, texto, precoCentavos, estilo, planoCodigo, dias } = rascunho
  const dados = { v: 1, categoriaId, uf, cidadeCodigo, titulo, texto, precoCentavos, estilo, planoCodigo, dias }
  return Buffer.from(JSON.stringify(dados), "utf8").toString("base64url")
}

/** Cookie vazio, mexido ou de outro formato vira "sem anúncio guardado"; a conferência de verdade vem na publicação (RN-334). */
export function lerRascunho(valor: string | null | undefined): RascunhoDoAnuncio | null {
  if (!valor || valor.length > 4000) return null
  try {
    const lido = FORMATO.safeParse(JSON.parse(Buffer.from(valor, "base64url").toString("utf8")))
    if (!lido.success) return null
    const { v: _versao, estilo, ...resto } = lido.data
    return {
      ...resto,
      estilo: {
        moldura: estilo.moldura as RascunhoDoAnuncio["estilo"]["moldura"],
        estiloTitulo: estilo.estiloTitulo as RascunhoDoAnuncio["estilo"]["estiloTitulo"],
        alinhamento: estilo.alinhamento as RascunhoDoAnuncio["estilo"]["alinhamento"],
        estrelas: estilo.estrelas,
      },
    }
  } catch {
    return null
  }
}

/**
 * RF-331 e RN-333: para onde vai quem guardou o anúncio.
 * Sem conta, criar a conta; sem o e-mail confirmado, o código; com tudo certo, o "Novo anúncio" preenchido.
 */
export function destinoDoRascunho(usuario: { perfil: Perfil; emailConfirmado: boolean } | null): string {
  const voltar = encodeURIComponent(NOVO_COM_RASCUNHO)
  if (!usuario) return `/cadastro?rascunho=1&voltar=${voltar}`
  if (usuario.perfil === "ADMIN") return "/painel/anuncios/novo"
  if (!usuario.emailConfirmado) return `/confirmar-email?voltar=${voltar}`
  return NOVO_COM_RASCUNHO
}

/** RN-333: quem já entrou e confirmou o e-mail vai de /anunciar ao "Novo anúncio", levando cidade, seção e plano. */
export function enderecoDoNovoAnuncio(busca: { uf?: string; cidade?: string; categoria?: string; plano?: string }): string {
  const consulta = new URLSearchParams()
  for (const chave of ["uf", "cidade", "categoria", "plano"] as const) {
    const valor = busca[chave]
    if (valor) consulta.set(chave, valor)
  }
  const texto = consulta.toString()
  return `/minha-conta/anuncios/novo${texto ? `?${texto}` : ""}`
}
