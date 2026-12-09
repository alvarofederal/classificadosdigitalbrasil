// APRESENTAÇÃO — novo anúncio (RF-10, RF-52). Cidade e seção podem vir do link "Anunciar aqui".

import type { Metadata } from "next"
import { Faixa } from "@/components/jornal/pecas"
import { ESTILO_PADRAO } from "@/domain/anuncio/anuncio"
import { ehPeriodo } from "@/domain/plano/plano"
import { container } from "@/infrastructure/container"
import { reaisParaCampo } from "@/lib/formatadores"
import { parametro } from "@/lib/formularios"
import { rascunhoGuardado } from "@/lib/rascunho-cookie"
import { exigirPerfil } from "@/lib/sessao"
import { EditorAnuncio } from "../../_componentes/editor-anuncio"
import { criarAnuncioAction } from "../../actions"

export const metadata: Metadata = { title: "Novo anúncio", robots: { index: false } }

type Busca = { uf?: string; cidade?: string; categoria?: string; plano?: string; rascunho?: string }

export default async function NovoAnuncio({ searchParams }: { searchParams: Promise<Busca> }) {
  const usuario = await exigirPerfil("ANUNCIANTE")
  const c = container()
  const [perfil, categorias, planos, banco] = await Promise.all([
    c.minhaConta.perfil(usuario.id, c.relogio.agora()),
    c.classificados.categoriasAtivas(),
    c.classificados.planosAVenda(),
    // Feature 017 (RF-172): quem tem saldo pode pôr o anúncio no ar com os dias do banco.
    c.minhaConta.saldoDoBanco(usuario.id),
  ])
  const busca = await searchParams
  // Feature 032 (RF-332, RN-335): quem escreveu o anúncio antes da conta volta com ele preenchido; pelo menu, começa em branco.
  const guardado = parametro(busca.rascunho) === "1" ? await rascunhoGuardado() : null

  // Do link "Anunciar aqui" vem a cidade da seção; sem ele, a cidade do cadastro.
  const cidadeDoLink = Number(parametro(busca.cidade))
  const cidade =
    (guardado ? c.localidades.cidade(guardado.cidadeCodigo) : null) ??
    c.localidades.cidade(cidadeDoLink) ??
    (perfil ? c.localidades.cidade(perfil.cidadeCodigo) : null)
  const categoria = categorias.find((cat) => cat.id === (guardado?.categoriaId ?? parametro(busca.categoria)))
  const plano = planos.find((p) => p.codigo === (guardado?.planoCodigo ?? parametro(busca.plano))) ?? planos[0]
  const dias = guardado && plano?.codigo === guardado.planoCodigo && ehPeriodo(guardado.dias) ? guardado.dias : undefined

  return (
    <div className="flex flex-col gap-5">
      <Faixa como="h1">Novo anúncio</Faixa>
      {guardado && (
        <p role="status" className="border-2 border-tinta px-3 py-2 text-sm">
          Este é o anúncio que você escreveu antes de entrar. Confira e publique: gere o Pix ou, se tiver, use os dias do seu banco.
        </p>
      )}
      <EditorAnuncio
        acao={criarAnuncioAction}
        categorias={categorias}
        planos={planos}
        planoAtual={plano?.codigo}
        diasAtual={dias}
        iniciais={{
          categoriaId: categoria?.id ?? "",
          uf: cidade?.uf ?? "",
          cidadeCodigo: cidade?.codigo ?? 0,
          titulo: guardado?.titulo ?? "",
          texto: guardado?.texto ?? "",
          preco: guardado ? reaisParaCampo(guardado.precoCentavos) : "",
          estilo: guardado?.estilo ?? ESTILO_PADRAO,
        }}
        textoDoBotao="Salvar e gerar o Pix"
        banco={banco}
        textoDoBotaoComBanco="Salvar e pôr no caderno"
        avisoComBanco="Ao salvar, o anúncio entra no caderno na hora, com os dias do banco, sem Pix. Depois você pode subir as fotos do álbum."
        aviso={
          c.pixAutomatico
            ? "Ao salvar, geramos o Pix. Assim que ele for pago, o anúncio entra no caderno sozinho. Depois você pode subir as fotos do álbum."
            : "Ao salvar, geramos o Pix. O anúncio entra no caderno quando o pagamento for confirmado. Depois você pode subir as fotos do álbum."
        }
      />
    </div>
  )
}
