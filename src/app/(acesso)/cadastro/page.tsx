import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Faixa } from "@/components/jornal/pecas"
import { parametro } from "@/lib/formularios"
import { rascunhoGuardado } from "@/lib/rascunho-cookie"
import { areaDoPerfil, usuarioAtual } from "@/lib/sessao"
import { container } from "@/infrastructure/container"
import { FormularioCadastro } from "../formularios-acesso"

export const metadata: Metadata = { title: "Criar conta", robots: { index: false } }

export default async function Cadastro({ searchParams }: { searchParams: Promise<{ voltar?: string; convite?: string; rascunho?: string }> }) {
  const usuario = await usuarioAtual()
  if (usuario) redirect(areaDoPerfil(usuario.perfil))
  const busca = await searchParams
  const voltar = parametro(busca.voltar) ?? undefined
  // Feature 015 (RF-254): a conta criada daqui fica ligada ao convite, se ele ainda valer.
  const codigoDoConvite = parametro(busca.convite)?.toUpperCase() ?? undefined
  const convite = codigoDoConvite ? await container().verConvite.executar(codigoDoConvite) : null
  // Feature 032 (RF-331, RF-333): quem escreveu o anúncio antes da conta vê que ele está guardado, e a cidade já vem dele.
  const guardado = parametro(busca.rascunho) === "1" ? await rascunhoGuardado() : null
  const entrar = voltar ? `/entrar?voltar=${encodeURIComponent(voltar)}${guardado ? "&rascunho=1" : ""}` : "/entrar"

  return (
    <div className="flex flex-col gap-5">
      <Faixa como="h1">Criar conta de anunciante</Faixa>
      {guardado && (
        <p role="status" className="border-2 border-tinta px-3 py-2 text-sm">
          <strong>Seu anúncio está guardado.</strong> Crie a conta para publicar. Depois do código que vai para o seu e-mail, você volta a ele para gerar o
          Pix. Já tem conta?{" "}
          <Link href={entrar} className="link">
            Entre
          </Link>
          .
        </p>
      )}
      <p className="text-sm">
        Com a conta você publica quantos anúncios quiser, paga cada um por Pix e recebe as mensagens dos interessados.
      </p>
      {convite?.ok && (
        <p className="border-2 border-tinta px-3 py-2 text-sm">
          Convite de <strong>{convite.valor.nomeDeQuemConvida}</strong>.
          {convite.valor.canal === "EMAIL" && " Crie a conta com o e-mail que recebeu o convite."}
        </p>
      )}
      <FormularioCadastro
        voltar={voltar}
        convite={convite?.ok ? codigoDoConvite : undefined}
        emailDoConvite={convite?.ok && convite.valor.canal === "EMAIL" ? convite.valor.emailDestino : null}
        ufInicial={guardado?.uf}
        cidadeInicial={guardado?.cidadeCodigo}
      />
      <p className="text-sm">
        Já tem conta?{" "}
        <Link href={entrar} className="link">
          Entrar
        </Link>
        .
      </p>
    </div>
  )
}
