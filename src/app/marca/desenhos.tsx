// APRESENTAÇÃO — os desenhos das peças da marca (feature 030: RF-311 a RF-314; RN-311 a RN-313).
// JSX para o next/og: só flexbox, e todo bloco com mais de um filho precisa de `display: flex`.

import type { CSSProperties, ReactElement, ReactNode } from "react"
import { letrasDaLinha } from "@/lib/cabecalho"
import { type DadosDaMarca, type PecaDaMarca, type QualPostagem, VIDEOS_DOS_ROTEIROS } from "@/lib/marca"

const TINTA = "#111111"
const PAPEL = "#ffffff"

interface Cores {
  tinta: string
  papel: string
}

const NORMAL: Cores = { tinta: TINTA, papel: PAPEL }
const NEGATIVO: Cores = { tinta: PAPEL, papel: TINTA }

/**
 * Largura de CLASSIFICADOS na Anton, em tamanhos da letra: 5,532 medidos no navegador com a fonte do site
 * (2026-12-01), menos o espaçamento de -0,01 em das 13 letras.
 */
export const RAZAO_CLASSIFICADOS = 5.4
/** Largura de CDB na Anton: 1,446 medidos, mais o espaçamento de 0,02 em das 3 letras. */
const RAZAO_SIGLA = 1.5

const ANTON = "Anton"
const OSWALD = "Oswald"
const SERIF = "PT Serif"

/** As letras que as peças usam, para pedir ao Google só o que precisa (como o kit e a Edição). */
export const LETRAS_DA_MARCA =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789ÁÂÃÀÇÉÊÍÓÔÕÚáâãàçéêíóôõú .,:;!?()/-–+$%ºª·×'\"@#&"

/** O nome com CLASSIFICADOS no tamanho pedido e DIGITAIS DO BRASIL de ponta a ponta embaixo (RN-232). */
function Nome({ largura, cores }: { largura: number; cores: Cores }) {
  const tamanho = largura / RAZAO_CLASSIFICADOS
  return (
    <div style={{ display: "flex", flexDirection: "column", color: cores.tinta }}>
      <div style={{ display: "flex", fontFamily: ANTON, fontSize: tamanho, lineHeight: 1, letterSpacing: -0.01 * tamanho }}>CLASSIFICADOS</div>
      <Espalhado texto="Digitais do Brasil" tamanho={tamanho * 0.2} estilo={{ marginTop: tamanho * 0.02 }} />
    </div>
  )
}

/** Letras espalhadas na largura de quem está em volta, com o vão entre as palavras maior que entre as letras. */
function Espalhado({ texto, tamanho, estilo }: { texto: string; tamanho: number; estilo?: CSSProperties }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: OSWALD, fontWeight: 600, fontSize: tamanho, lineHeight: 1.1, ...estilo }}>
      {letrasDaLinha(texto.toUpperCase()).map((p, i) =>
        p.tipo === "letra" ? <span key={i}>{p.letra}</span> : <span key={i} style={{ width: tamanho * 0.35 }} />,
      )}
    </div>
  )
}

/** A linha fina do cabeçalho do site: dois fios e um texto em cada ponta. */
function LinhaFina({ esquerda, direita, tamanho, cores }: { esquerda: string; direita: string; tamanho: number; cores: Cores }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        borderTop: `${Math.max(2, tamanho * 0.14)}px solid ${cores.tinta}`,
        borderBottom: `${Math.max(1, tamanho * 0.07)}px solid ${cores.tinta}`,
        padding: `${tamanho * 0.35}px 0`,
        marginTop: tamanho * 0.5,
        fontFamily: OSWALD,
        fontWeight: 600,
        fontSize: tamanho,
        letterSpacing: tamanho * 0.12,
        lineHeight: 1.1,
        color: cores.tinta,
      }}
    >
      <span>{esquerda}</span>
      <span>{direita}</span>
    </div>
  )
}

/** O nome com a linha fina embaixo, como o topo do site. */
function Cabecalho({ largura, d, esquerda = "TODO O BRASIL", direita, cores = NORMAL }: { largura: number; d: DadosDaMarca; esquerda?: string; direita?: string; cores?: Cores }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <Nome largura={largura} cores={cores} />
      <LinhaFina esquerda={esquerda} direita={direita ?? `ANÚNCIO A PARTIR DE ${d.preco}`} tamanho={largura * 0.03} cores={cores} />
    </div>
  )
}

function Sigla({ tamanho, cores }: { tamanho: number; cores: Cores }) {
  return <div style={{ display: "flex", fontFamily: ANTON, fontSize: tamanho, lineHeight: 1, letterSpacing: 0.02 * tamanho, color: cores.tinta }}>CDB</div>
}

/** CDB grande, com o nome inteiro embaixo, da largura da sigla. */
function SiglaComNome({ largura, cores }: { largura: number; cores: Cores }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Sigla tamanho={largura / RAZAO_SIGLA} cores={cores} />
      <div style={{ display: "flex", width: largura, height: largura * 0.018, background: cores.tinta, marginTop: largura * 0.05, marginBottom: largura * 0.05 }} />
      <Nome largura={largura} cores={cores} />
    </div>
  )
}

/** Círculo com fio duplo, cheio de papel; fora dele, transparente (RN-312). */
function Circulo({ diametro, cores, children }: { diametro: number; cores: Cores; children: ReactNode }) {
  const grosso = diametro * 0.016
  const vao = diametro * 0.018
  return (
    <div
      style={{
        display: "flex",
        width: diametro,
        height: diametro,
        borderRadius: "50%",
        background: cores.papel,
        border: `${grosso}px solid ${cores.tinta}`,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          width: diametro - 2 * grosso - 2 * vao,
          height: diametro - 2 * grosso - 2 * vao,
          borderRadius: "50%",
          border: `${diametro * 0.005}px solid ${cores.tinta}`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  )
}

/** Moldura quadrada com fio duplo, como a caixa do anúncio de destaque. */
function Moldura({ cores, children, grosso, vao }: { cores: Cores; children: ReactNode; grosso: number; vao: number }) {
  return (
    <div style={{ display: "flex", flex: 1, alignSelf: "stretch", border: `${grosso}px solid ${cores.tinta}`, padding: vao }}>
      <div style={{ display: "flex", flex: 1, border: `${Math.max(2, grosso / 3)}px solid ${cores.tinta}`, alignItems: "center", justifyContent: "center" }}>
        {children}
      </div>
    </div>
  )
}

function Fio({ espessura, cores = NORMAL, estilo }: { espessura: number; cores?: Cores; estilo?: CSSProperties }) {
  return <div style={{ display: "flex", height: espessura, background: cores.tinta, ...estilo }} />
}

function FioDuplo({ espessura, cores = NORMAL, estilo }: { espessura: number; cores?: Cores; estilo?: CSSProperties }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", ...estilo }}>
      <Fio espessura={espessura} cores={cores} />
      <Fio espessura={Math.max(1, espessura / 3)} cores={cores} estilo={{ marginTop: espessura * 0.8 }} />
    </div>
  )
}

function Tarja({ texto, tamanho, estilo }: { texto: string; tamanho: number; estilo?: CSSProperties }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        background: TINTA,
        color: PAPEL,
        fontFamily: OSWALD,
        fontWeight: 600,
        fontSize: tamanho,
        letterSpacing: tamanho * 0.1,
        padding: `${tamanho * 0.25}px ${tamanho * 0.5}px`,
        lineHeight: 1.1,
        ...estilo,
      }}
    >
      {texto.toUpperCase()}
    </div>
  )
}

function Endereco({ d, tamanho, estilo }: { d: DadosDaMarca; tamanho: number; estilo?: CSSProperties }) {
  return (
    <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: tamanho, letterSpacing: tamanho * 0.02, lineHeight: 1.1, ...estilo }}>{d.endereco}</div>
  )
}

function Qr({ qr, lado }: { qr: string | null; lado: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return qr ? <img src={qr} width={lado} height={lado} alt="" style={{ border: `3px solid ${TINTA}` }} /> : null
}

function Pagina({ cores = NORMAL, transparente = false, estilo, children }: { cores?: Cores; transparente?: boolean; estilo?: CSSProperties; children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: transparente ? "transparent" : cores.papel,
        color: cores.tinta,
        fontFamily: SERIF,
        ...estilo,
      }}
    >
      {children}
    </div>
  )
}

// ——— Postagens ———

function Caixa({ titulo, texto, tamanho }: { titulo: string; texto: string; tamanho: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", border: `3px solid ${TINTA}` }}>
      <Tarja texto={titulo} tamanho={tamanho * 0.95} estilo={{ justifyContent: "flex-start" }} />
      <div style={{ display: "flex", padding: `${tamanho * 0.45}px ${tamanho * 0.6}px`, fontSize: tamanho, lineHeight: 1.3 }}>{texto}</div>
    </div>
  )
}

function Passo({ numero, titulo, texto, tamanho }: { numero: number; titulo: string; texto: string; tamanho: number }) {
  const bola = tamanho * 3
  return (
    <div style={{ display: "flex", alignItems: "center", gap: tamanho }}>
      <div
        style={{
          display: "flex",
          flexShrink: 0,
          width: bola,
          height: bola,
          borderRadius: "50%",
          background: TINTA,
          color: PAPEL,
          alignItems: "center",
          justifyContent: "center",
          fontFamily: ANTON,
          fontSize: bola * 0.6,
          lineHeight: 1,
        }}
      >
        {String(numero)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: tamanho * 0.2 }}>
        <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: tamanho * 1.3, letterSpacing: tamanho * 0.06, lineHeight: 1.1 }}>
          {titulo.toUpperCase()}
        </div>
        <div style={{ display: "flex", fontSize: tamanho, lineHeight: 1.3 }}>{texto}</div>
      </div>
    </div>
  )
}

function Rodape({ d, qr, tamanho, chamada }: { d: DadosDaMarca; qr: string | null; tamanho: number; chamada: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: tamanho, borderTop: `6px solid ${TINTA}`, paddingTop: tamanho * 0.7 }}>
      <Qr qr={qr} lado={tamanho * 4.6} />
      <div style={{ display: "flex", flexDirection: "column", gap: tamanho * 0.3 }}>
        <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: tamanho * 0.75, letterSpacing: tamanho * 0.08 }}>{chamada.toUpperCase()}</div>
        <Endereco d={d} tamanho={tamanho * 1.25} />
      </div>
    </div>
  )
}

function Postagem({ qual, d, qr }: { qual: QualPostagem; d: DadosDaMarca; qr: string | null }) {
  const anuncio = `a partir de ${d.preco} por ${d.dias} dias`
  const corpo: Record<QualPostagem, ReactNode> = {
    apresentacao: (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-around" }}>
        <div style={{ display: "flex", textAlign: "center", fontFamily: ANTON, fontSize: 70, lineHeight: 1.08 }}>
          POR CIDADE E SEÇÃO, COMO NO CADERNO DO JORNAL
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <Caixa titulo="Para procurar" texto="Escolha a cidade e a seção e fale com o anunciante pela página do anúncio. De graça e sem cadastro." tamanho={30} />
          <Caixa titulo="Para anunciar" texto={`Crie a conta, escreva o anúncio e pague pelo Pix: ${anuncio}.`} tamanho={30} />
          <Caixa titulo="Para divulgar" texto="Cada anúncio vem com imagem para o status, cartaz com QR Code e link curto." tamanho={30} />
        </div>
      </div>
    ),
    "como-anunciar": (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-around" }}>
        <Tarja texto="Como anunciar" tamanho={64} />
        <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
          <Passo numero={1} titulo="Crie a conta" texto="Nome, CPF, celular e cidade. Nada disso aparece no anúncio." tamanho={34} />
          <Passo numero={2} titulo="Escreva o anúncio" texto="Você vê como ele sai no caderno antes de pagar." tamanho={34} />
          <Passo numero={3} titulo="Pague pelo Pix" texto={`${anuncio.charAt(0).toUpperCase()}${anuncio.slice(1)}. O anúncio entra no ar quando o Pix cai.`} tamanho={34} />
        </div>
      </div>
    ),
    "para-quem-procura": (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-around" }}>
        <Tarja texto="Para quem procura" tamanho={64} />
        <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
          <Passo numero={1} titulo="Escolha a cidade" texto="Os anúncios são separados por cidade." tamanho={33} />
          <Passo numero={2} titulo="Escolha a seção" texto="Veículos, imóveis, serviços e as outras seções do caderno." tamanho={33} />
          <Passo numero={3} titulo="Mande uma mensagem" texto="Pela página do anúncio, sem cadastro." tamanho={33} />
        </div>
        <div style={{ display: "flex", border: `3px solid ${TINTA}`, padding: 8 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, border: `1px solid ${TINTA}`, padding: "16px 22px", gap: 6 }}>
            <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 34, letterSpacing: 2 }}>DE GRAÇA E SEM CADASTRO</div>
            <div style={{ display: "flex", fontSize: 28, lineHeight: 1.3 }}>Combine direto com o anunciante e não pague nada antes de ver o produto.</div>
          </div>
        </div>
      </div>
    ),
  }
  return (
    <Pagina estilo={{ justifyContent: "space-between", alignItems: "stretch", padding: "54px 60px 50px" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Cabecalho largura={900} d={d} />
      </div>
      {/* No next/og, fragmento vira uma linha; por isso cada miolo é uma coluna. */}
      {corpo[qual]}
      <Rodape d={d} qr={qr} tamanho={36} chamada="Link na bio" />
    </Pagina>
  )
}

function Story({ d, qr }: { d: DadosDaMarca; qr: string | null }) {
  return (
    <Pagina estilo={{ justifyContent: "space-between", padding: "210px 70px 230px" }}>
      <Cabecalho largura={900} d={d} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", fontFamily: ANTON, fontSize: 112, lineHeight: 1.05 }}>ANUNCIE A PARTIR DE</div>
        <div style={{ display: "flex", fontFamily: ANTON, fontSize: 250, lineHeight: 1.05 }}>{d.preco}</div>
        <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 46, letterSpacing: 3, marginTop: 10 }}>
          {`POR ${d.dias} DIAS, PAGO POR PIX`}
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 40, textAlign: "center", lineHeight: 1.3 }}>
        Procurar é de graça e sem cadastro.
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <Qr qr={qr} lado={300} />
        <Endereco d={d} tamanho={54} />
      </div>
    </Pagina>
  )
}

function Destaque({ palavra }: { palavra: string }) {
  return (
    <Pagina>
      <div style={{ display: "flex", width: 760, height: 760, borderRadius: "50%", background: TINTA, alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            width: 700,
            height: 700,
            borderRadius: "50%",
            border: `5px solid ${PAPEL}`,
            alignItems: "center",
            justifyContent: "center",
            color: PAPEL,
            fontFamily: ANTON,
            fontSize: 132,
            letterSpacing: 2,
          }}
        >
          {palavra.toUpperCase()}
        </div>
      </div>
    </Pagina>
  )
}

// ——— Capas ———

function BannerDoYoutube({ d }: { d: DadosDaMarca }) {
  // RN-313: o que importa cabe em 1546 × 423, no meio; os fios atravessam a largura toda, para a TV.
  return (
    <Pagina>
      <Fio espessura={14} estilo={{ width: "100%" }} />
      <div style={{ display: "flex", width: 1546, height: 423, alignItems: "center", justifyContent: "center" }}>
        <Cabecalho largura={1180} d={d} esquerda="CLASSIFICADOS POR CIDADE E SEÇÃO" direita={d.endereco} />
      </div>
      <FioDuplo espessura={10} estilo={{ width: "100%" }} />
    </Pagina>
  )
}

function CapaDaPaginaDoLinkedin({ d }: { d: DadosDaMarca }) {
  // RN-313: o logo da página cobre o canto de baixo à esquerda; o texto vai para a direita.
  return (
    <Pagina estilo={{ justifyContent: "space-between" }}>
      <Fio espessura={6} estilo={{ width: "100%" }} />
      <div style={{ display: "flex", width: "100%", justifyContent: "flex-end", alignItems: "center", paddingRight: 44, gap: 30 }}>
        <Nome largura={380} cores={NORMAL} />
        <div style={{ display: "flex", width: 3, height: 104, background: TINTA }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 22, letterSpacing: 2 }}>CLASSIFICADOS POR CIDADE E SEÇÃO</div>
          <Endereco d={d} tamanho={30} />
        </div>
      </div>
      <FioDuplo espessura={4} estilo={{ width: "100%", marginBottom: 6 }} />
    </Pagina>
  )
}

function CapaDoPerfilDoLinkedin({ d }: { d: DadosDaMarca }) {
  // RN-313: a foto do perfil cobre a parte de baixo à esquerda; o texto fica à direita.
  return (
    <Pagina estilo={{ justifyContent: "space-between" }}>
      <Fio espessura={10} estilo={{ width: "100%" }} />
      <div style={{ display: "flex", width: "100%", justifyContent: "flex-end", paddingRight: 90 }}>
        <Cabecalho largura={760} d={d} esquerda="POR CIDADE E SEÇÃO" direita={d.endereco} />
      </div>
      <FioDuplo espessura={7} estilo={{ width: "100%", marginBottom: 10 }} />
    </Pagina>
  )
}

function CapaDoFacebook({ d }: { d: DadosDaMarca }) {
  // RN-313: no celular, o Facebook corta as laterais; o texto fica no meio.
  return (
    <Pagina estilo={{ justifyContent: "space-between" }}>
      <Fio espessura={12} estilo={{ width: "100%" }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <Cabecalho largura={960} d={d} />
        <Endereco d={d} tamanho={46} />
      </div>
      <FioDuplo espessura={8} estilo={{ width: "100%", marginBottom: 12 }} />
    </Pagina>
  )
}

function PostagemDeitada({ d, qr }: { d: DadosDaMarca; qr: string | null }) {
  return (
    <Pagina estilo={{ flexDirection: "row", alignItems: "stretch", padding: "44px 50px", gap: 44 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <div style={{ display: "flex" }}>
          <Cabecalho largura={640} d={d} />
        </div>
        <div style={{ display: "flex", fontFamily: ANTON, fontSize: 46, lineHeight: 1.1 }}>POR CIDADE E SEÇÃO, COMO NO CADERNO DO JORNAL</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 26, lineHeight: 1.3 }}>
          <div style={{ display: "flex" }}>Procurar: de graça e sem cadastro.</div>
          <div style={{ display: "flex" }}>{`Anunciar: a partir de ${d.preco} por ${d.dias} dias, pago por Pix.`}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, borderLeft: `4px solid ${TINTA}`, paddingLeft: 40 }}>
        <Qr qr={qr} lado={250} />
        <Endereco d={d} tamanho={25} />
      </div>
    </Pagina>
  )
}

function CapaDoVideo({ video, deitada, d }: { video: number; deitada: boolean; d: DadosDaMarca }) {
  const roteiro = VIDEOS_DOS_ROTEIROS.find((v) => v.numero === video) ?? VIDEOS_DOS_ROTEIROS[0]
  const titulo = roteiro.titulo(d.preco).toUpperCase()
  if (deitada) {
    return (
      <Pagina estilo={{ justifyContent: "space-between", alignItems: "stretch", padding: "50px 64px 46px" }}>
        <div style={{ display: "flex" }}>
          <Nome largura={430} cores={NORMAL} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", fontFamily: ANTON, fontSize: 132, lineHeight: 1.02 }}>{titulo}</div>
          <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 46, letterSpacing: 2 }}>{roteiro.linha.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Fio espessura={8} />
          <Endereco d={d} tamanho={38} />
        </div>
      </Pagina>
    )
  }
  return (
    <Pagina estilo={{ justifyContent: "space-between", padding: "210px 72px 230px" }}>
      <Cabecalho largura={880} d={d} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div style={{ display: "flex", textAlign: "center", fontFamily: ANTON, fontSize: 172, lineHeight: 1.04 }}>{titulo}</div>
        <div style={{ display: "flex", textAlign: "center", fontFamily: OSWALD, fontWeight: 600, fontSize: 54, letterSpacing: 2, lineHeight: 1.2 }}>
          {roteiro.linha.toUpperCase()}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Fio espessura={8} estilo={{ width: 880 }} />
        <Endereco d={d} tamanho={52} />
      </div>
    </Pagina>
  )
}

/** Precisa do QR Code do site (RN-310). */
export function levaQr(peca: PecaDaMarca): boolean {
  return ["postagem", "story", "postagem-deitada"].includes(peca.desenho.tipo)
}

export function desenhar(peca: PecaDaMarca, d: DadosDaMarca, qr: string | null): ReactElement {
  const cores = peca.negativo ? NEGATIVO : NORMAL
  const desenho = peca.desenho
  switch (desenho.tipo) {
    case "nome":
      return (
        <Pagina cores={cores}>
          <Nome largura={1720} cores={cores} />
        </Pagina>
      )
    case "nome-quadrado":
      return (
        <Pagina cores={cores}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Fio espessura={16} cores={cores} estilo={{ marginBottom: 40 }} />
            <Nome largura={880} cores={cores} />
            <FioDuplo espessura={12} cores={cores} estilo={{ marginTop: 40 }} />
          </div>
        </Pagina>
      )
    case "nome-redondo":
      return (
        <Pagina cores={cores} transparente>
          <Circulo diametro={1076} cores={cores}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <Fio espessura={12} cores={cores} estilo={{ marginBottom: 32 }} />
              <Nome largura={760} cores={cores} />
              <FioDuplo espessura={9} cores={cores} estilo={{ marginTop: 32 }} />
            </div>
          </Circulo>
        </Pagina>
      )
    case "sigla-quadrada":
      return (
        <Pagina cores={cores} estilo={{ padding: 56 }}>
          <Moldura cores={cores} grosso={14} vao={14}>
            <SiglaComNome largura={600} cores={cores} />
          </Moldura>
        </Pagina>
      )
    case "sigla-redonda":
      return (
        <Pagina cores={cores} transparente>
          <Circulo diametro={1076} cores={cores}>
            <SiglaComNome largura={560} cores={cores} />
          </Circulo>
        </Pagina>
      )
    case "perfil":
      // RN-312: quadrada, com o desenho dentro do círculo que a rede recorta.
      return (
        <Pagina>
          <Circulo diametro={1000} cores={NORMAL}>
            <SiglaComNome largura={540} cores={NORMAL} />
          </Circulo>
        </Pagina>
      )
    case "postagem":
      return <Postagem qual={desenho.qual} d={d} qr={qr} />
    case "story":
      return <Story d={d} qr={qr} />
    case "destaque":
      return <Destaque palavra={desenho.palavra} />
    case "banner-youtube":
      return <BannerDoYoutube d={d} />
    case "capa-linkedin-pagina":
      return <CapaDaPaginaDoLinkedin d={d} />
    case "capa-linkedin-perfil":
      return <CapaDoPerfilDoLinkedin d={d} />
    case "capa-facebook":
      return <CapaDoFacebook d={d} />
    case "postagem-deitada":
      return <PostagemDeitada d={d} qr={qr} />
    case "capa-video":
      return <CapaDoVideo video={desenho.video} deitada={desenho.deitada} d={d} />
  }
}
