// APRESENTAÇÃO — o anúncio do administrador: de graça, sem prazo e em qualquer plano (feature 025: RF-260, RN-260).

import type { Metadata } from "next"
import { Faixa } from "@/components/jornal/pecas"
import { ESTILO_PADRAO } from "@/domain/anuncio/anuncio"
import { container } from "@/infrastructure/container"
import { exigirPerfil } from "@/lib/sessao"
import { EditorAnuncio } from "../../../minha-conta/_componentes/editor-anuncio"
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
      <p className="text-sm">Anúncio da sua conta: sem limite, sem Pix e sem prazo. Ele fica no caderno até você desativar ou remover.</p>
      <EditorAnuncio
        acao={criarAnuncioDoAdminAction}
        categorias={categorias}
        planosSemCobranca={planos.map((p) => ({ codigo: p.codigo, nome: p.nome }))}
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
        textoDoBotao="Salvar e pôr no caderno"
        aviso="Ao salvar, o anúncio entra no caderno na hora. Depois você sobe as fotos na tela dele."
      />
    </div>
  )
}
