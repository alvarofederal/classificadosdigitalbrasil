// APRESENTAÇÃO — "Anunciar" sem conta: o editor primeiro, a conta só na hora de publicar (feature 032: RF-330, RF-331, RN-333).

import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { EditorAnuncio } from "@/app/minha-conta/_componentes/editor-anuncio"
import { Faixa } from "@/components/jornal/pecas"
import { ESTILO_PADRAO } from "@/domain/anuncio/anuncio"
import { ehPeriodo } from "@/domain/plano/plano"
import { container } from "@/infrastructure/container"
import { reaisParaCampo } from "@/lib/formatadores"
import { parametro } from "@/lib/formularios"
import { precoInicial } from "@/lib/planos"
import { DIAS_DO_RASCUNHO, enderecoDoNovoAnuncio } from "@/lib/rascunho"
import { rascunhoGuardado } from "@/lib/rascunho-cookie"
import { usuarioAtual } from "@/lib/sessao"
import { guardarRascunhoAction } from "./actions"

export const metadata: Metadata = {
  title: "Anunciar",
  description: "Escreva o seu anúncio e veja como ele sai no caderno da sua cidade. A conta só é pedida na hora de publicar.",
}

type Busca = { uf?: string; cidade?: string; categoria?: string; plano?: string }

export default async function Anunciar({ searchParams }: { searchParams: Promise<Busca> }) {
  const busca = await searchParams
  const link = {
    uf: parametro(busca.uf) ?? undefined,
    cidade: parametro(busca.cidade) ?? undefined,
    categoria: parametro(busca.categoria) ?? undefined,
    plano: parametro(busca.plano) ?? undefined,
  }
  // RN-333: quem já entrou e confirmou o e-mail escreve no "Novo anúncio", com o saldo do banco.
  const usuario = await usuarioAtual()
  if (usuario?.perfil === "ADMIN") redirect("/painel/anuncios/novo")
  if (usuario?.emailConfirmado) redirect(enderecoDoNovoAnuncio(link))

  const c = container()
  const [categorias, planos, guardado] = await Promise.all([c.classificados.categoriasAtivas(), c.classificados.planosAVenda(), rascunhoGuardado()])

  // Quem volta antes de criar a conta encontra o que já tinha escrito; o link "Anunciar aqui" manda na cidade e na seção.
  const cidade = c.localidades.cidade(Number(link.cidade)) ?? (guardado ? c.localidades.cidade(guardado.cidadeCodigo) : null)
  const categoria = categorias.find((cat) => cat.id === link.categoria) ?? categorias.find((cat) => cat.id === guardado?.categoriaId)
  const plano = planos.find((p) => p.codigo === link.plano) ?? planos.find((p) => p.codigo === guardado?.planoCodigo) ?? planos[0]
  const dias = guardado && plano?.codigo === guardado.planoCodigo && ehPeriodo(guardado.dias) ? guardado.dias : undefined

  return (
    <div className="flex flex-col gap-5 pt-3 pb-8">
      <div className="flex flex-col gap-2">
        <Faixa como="h1">Anunciar</Faixa>
        <p className="max-w-3xl text-sm">
          Escreva o anúncio e veja como ele sai no caderno. A conta só é pedida na hora de publicar. Anúncio a partir de {precoInicial(planos)}, pago por
          Pix.
        </p>
        <p className="text-sm">
          Já tem conta?{" "}
          <Link href={`/entrar?voltar=${encodeURIComponent(enderecoDoNovoAnuncio(link))}`} className="link">
            Entre antes de escrever
          </Link>{" "}
          e use também os dias do seu banco.
        </p>
      </div>
      <EditorAnuncio
        acao={guardarRascunhoAction}
        categorias={categorias}
        planos={planos}
        planoAtual={plano?.codigo}
        diasAtual={dias}
        iniciais={{
          categoriaId: categoria?.id ?? "",
          uf: cidade?.uf ?? guardado?.uf ?? "",
          cidadeCodigo: cidade?.codigo ?? 0,
          titulo: guardado?.titulo ?? "",
          texto: guardado?.texto ?? "",
          preco: guardado ? reaisParaCampo(guardado.precoCentavos) : "",
          estilo: guardado?.estilo ?? ESTILO_PADRAO,
        }}
        textoDoBotao="Continuar para publicar"
        aviso={`Para publicar, você cria a conta no próximo passo, ou entra, se já tiver. O anúncio fica guardado neste aparelho por ${DIAS_DO_RASCUNHO} dias.`}
      />
    </div>
  )
}
