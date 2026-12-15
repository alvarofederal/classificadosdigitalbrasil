// APRESENTAÇÃO — o anúncio do administrador: de graça, sem prazo e em qualquer plano (feature 025: RF-260, RN-260), em passos (feature 035).

import type { Metadata } from "next"
import { Faixa } from "@/components/jornal/pecas"
import { ESTILO_PADRAO } from "@/domain/anuncio/anuncio"
import { container } from "@/infrastructure/container"
import { exigirPerfil } from "@/lib/sessao"
import { NovoAnuncioEmPassos } from "../../../minha-conta/_componentes/novo-anuncio-em-passos"
import { criarAnuncioDoAdminAction } from "../../actions"

export const metadata: Metadata = { title: "Novo anúncio", robots: { index: false } }

export default async function NovoAnuncioDoAdministrador() {
  const admin = await exigirPerfil("ADMIN")
  const c = container()
  const [categorias, planos, perfil] = await Promise.all([
    c.classificados.categoriasAtivas(),
    c.painel.planos(),
    c.minhaConta.perfil(admin.id, c.relogio.agora()),
  ])
  // A cidade do cadastro do administrador vem marcada; ele troca à vontade.
  const cidade = perfil ? c.localidades.cidade(perfil.cidadeCodigo) : null

  return (
    <div className="flex flex-col gap-5">
      <Faixa como="h1">Novo anúncio</Faixa>
      <NovoAnuncioEmPassos
        acao={criarAnuncioDoAdminAction}
        categorias={categorias}
        planos={planos}
        semCobranca
        planoAtual="SIMPLES"
        iniciais={{
          categoriaId: "",
          uf: cidade?.uf ?? "",
          cidadeCodigo: cidade?.codigo ?? 0,
          titulo: "",
          texto: "",
          preco: "",
          estilo: ESTILO_PADRAO,
        }}
        textoDoBotao="Pôr no caderno"
        avisoNoFim="Sem Pix e sem prazo: fica no caderno até você desativar ou remover."
      />
    </div>
  )
}
