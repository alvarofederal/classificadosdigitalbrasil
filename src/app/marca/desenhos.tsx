// APRESENTAÇÃO — os desenhos das peças da marca (feature 030: RF-311 a RF-314; RN-311 a RN-313).
// JSX para o next/og: só flexbox, e todo bloco com mais de um filho precisa de `display: flex`.

import type { CSSProperties, ReactElement, ReactNode } from "react"
import { letrasDaLinha } from "@/lib/cabecalho"
import {
  CARROSSEIS,
  type DadosDaMarca,
  type PecaDaMarca,
  type QualCarrossel,
  type QualPostagem,
  SECOES_DIVULGADAS,
  VIDEOS_DOS_ROTEIROS,
  cadernoDaSecao,
  cadernoDeBrasilia,
  paginasDoCarrossel,
} from "@/lib/marca"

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
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789ÁÂÃÀÇÉÊÍÓÔÕÚáâãàçéêíóôõú .,:;!?()/-–+$%ºª·×'\"@#&»"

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

// ——— Feature 031: seções, índice, carrosséis e impressos ———

function Chamada({ texto, tamanho, centro = false, estilo }: { texto: string; tamanho: number; centro?: boolean; estilo?: CSSProperties }) {
  return (
    <div style={{ display: "flex", fontFamily: ANTON, fontSize: tamanho, lineHeight: 1.12, textAlign: centro ? "center" : "left", ...estilo }}>{texto.toUpperCase()}</div>
  )
}

function Paragrafo({ texto, tamanho, centro = false }: { texto: string; tamanho: number; centro?: boolean }) {
  return <div style={{ display: "flex", fontSize: tamanho, lineHeight: 1.35, textAlign: centro ? "center" : "left" }}>{texto}</div>
}

/** Caixa de fio duplo com linhas de rótulo, como o aviso da 3ª postagem. */
function Selo({ linhas, tamanho }: { linhas: string[]; tamanho: number }) {
  return (
    <div style={{ display: "flex", border: `${Math.round(tamanho / 10)}px solid ${TINTA}`, padding: tamanho * 0.22 }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, border: `2px solid ${TINTA}`, padding: `${tamanho * 0.4}px ${tamanho * 0.6}px`, gap: tamanho * 0.2 }}>
        {linhas.map((l) => (
          <div key={l} style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: tamanho, letterSpacing: tamanho * 0.05, lineHeight: 1.15 }}>
            {l.toUpperCase()}
          </div>
        ))}
      </div>
    </div>
  )
}

function PecaDaSecao({ slug, emPe, d, qr }: { slug: string; emPe: boolean; d: DadosDaMarca; qr: string | null }) {
  const secao = SECOES_DIVULGADAS.find((s) => s.slug === slug) ?? SECOES_DIVULGADAS[0]
  const selo = [`Anúncio a partir de ${d.preco} por ${d.dias} dias`, "Pago por Pix · sem taxa sobre a venda"]
  if (emPe) {
    return (
      <Pagina estilo={{ justifyContent: "space-between", alignItems: "stretch", padding: "190px 70px 210px" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Cabecalho largura={860} d={d} esquerda="BRASÍLIA · DF" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <Tarja texto={secao.nome} tamanho={44} />
          <Chamada texto={secao.chamada} tamanho={126} centro />
          <Paragrafo texto={secao.texto} tamanho={42} centro />
        </div>
        <Selo linhas={selo} tamanho={34} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <Qr qr={qr} lado={270} />
          <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 32, letterSpacing: 3 }}>{`CADERNO DE ${secao.curto.toUpperCase()} EM BRASÍLIA`}</div>
          <Endereco d={d} tamanho={54} />
        </div>
      </Pagina>
    )
  }
  return (
    <Pagina estilo={{ justifyContent: "space-between", alignItems: "stretch", padding: "54px 60px 50px" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Cabecalho largura={900} d={d} esquerda="BRASÍLIA · DF" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-around" }}>
        <Tarja texto={secao.nome} tamanho={44} />
        <Chamada texto={secao.chamada} tamanho={108} />
        <Paragrafo texto={secao.texto} tamanho={38} />
        <Selo linhas={selo} tamanho={32} />
      </div>
      <Rodape d={d} qr={qr} tamanho={36} chamada={`Caderno de ${secao.curto} em Brasília`} />
    </Pagina>
  )
}

function Indice({ d, qr }: { d: DadosDaMarca; qr: string | null }) {
  const nomes = d.secoes.map((s) => s.nome.toUpperCase())
  const metade = Math.ceil(nomes.length / 2)
  const coluna = (lista: string[]) => (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 10 }}>
      {lista.map((n) => (
        <div key={n} style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 29, letterSpacing: 1, lineHeight: 1.15, borderBottom: `1px solid ${TINTA}`, paddingBottom: 8 }}>
          {n}
        </div>
      ))}
    </div>
  )
  return (
    <Pagina estilo={{ justifyContent: "space-between", alignItems: "stretch", padding: "54px 60px 50px" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Cabecalho largura={900} d={d} esquerda="BRASÍLIA · DF" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-around" }}>
        <Tarja texto={`As ${nomes.length} seções do caderno`} tamanho={48} />
        <div style={{ display: "flex", gap: 40 }}>
          {coluna(nomes.slice(0, metade))}
          {coluna(nomes.slice(metade))}
        </div>
        <Paragrafo texto={`Procure de graça. Anuncie a partir de ${d.preco} por ${d.dias} dias, na seção certa, na sua cidade.`} tamanho={32} />
      </div>
      <Rodape d={d} qr={qr} tamanho={36} chamada="Caderno de Brasília" />
    </Pagina>
  )
}

function Carrossel({ qual, pagina, d, qr }: { qual: QualCarrossel; pagina: number; d: DadosDaMarca; qr: string | null }) {
  const c = CARROSSEIS[qual]
  const total = paginasDoCarrossel(qual)
  const arraste = (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `6px solid ${TINTA}`, paddingTop: 18 }}>
      <Endereco d={d} tamanho={34} />
      <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 34, letterSpacing: 3 }}>{`${pagina}/${total}  ARRASTE »`}</div>
    </div>
  )
  if (pagina === 1) {
    return (
      <Pagina estilo={{ justifyContent: "space-between", alignItems: "stretch", padding: "54px 60px 50px" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Cabecalho largura={900} d={d} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          <Chamada texto={c.capa} tamanho={150} />
          <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 46, letterSpacing: 3 }}>{c.linha.toUpperCase()}</div>
        </div>
        {arraste}
      </Pagina>
    )
  }
  if (pagina < total) {
    const item = c.itens[pagina - 2]
    return (
      <Pagina estilo={{ justifyContent: "space-between", alignItems: "stretch", padding: "54px 60px 50px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `3px solid ${TINTA}`, paddingBottom: 18 }}>
          <Nome largura={360} cores={NORMAL} />
          <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 30, letterSpacing: 3 }}>{c.nome.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
          <div
            style={{
              display: "flex",
              width: 230,
              height: 230,
              borderRadius: "50%",
              background: TINTA,
              color: PAPEL,
              alignItems: "center",
              justifyContent: "center",
              fontFamily: ANTON,
              fontSize: 150,
              lineHeight: 1,
            }}
          >
            {String(pagina - 1)}
          </div>
          <Chamada texto={item.titulo} tamanho={124} />
          <Paragrafo texto={item.texto} tamanho={46} />
        </div>
        {arraste}
      </Pagina>
    )
  }
  const fim =
    qual === "vender"
      ? { titulo: `Anuncie a partir de ${d.preco}`, texto: "Seu anúncio já vem com imagem para o status, cartaz com QR Code e link curto. Sem taxa sobre a venda." }
      : { titulo: "Procure na sua cidade", texto: "Os anúncios ficam por cidade e seção, como no jornal. Procurar é de graça e não precisa de cadastro." }
  return (
    <Pagina estilo={{ justifyContent: "space-between", alignItems: "stretch", padding: "54px 60px 50px" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Cabecalho largura={900} d={d} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        <Chamada texto={fim.titulo} tamanho={120} />
        <Paragrafo texto={fim.texto} tamanho={42} />
      </div>
      <Rodape d={d} qr={qr} tamanho={40} chamada="Link na bio" />
    </Pagina>
  )
}

/** Tira de destacar do cartaz de mural: o endereço girado, para ler de baixo para cima. */
function Tira({ d, largura, altura, primeira }: { d: DadosDaMarca; largura: number; altura: number; primeira: boolean }) {
  const comprimento = altura - 60
  const grossura = largura - 30
  return (
    <div style={{ display: "flex", position: "relative", width: largura, height: altura, borderLeft: primeira ? "none" : `3px dashed ${TINTA}` }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          position: "absolute",
          width: comprimento,
          height: grossura,
          left: (largura - comprimento) / 2,
          top: (altura - grossura) / 2,
          transform: "rotate(-90deg)",
          gap: 6,
        }}
      >
        <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 54, letterSpacing: 1 }}>{d.endereco}</div>
        <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 38, letterSpacing: 3 }}>{`ANÚNCIO A PARTIR DE ${d.preco}`}</div>
      </div>
    </div>
  )
}

function CartazMural({ d, qr }: { d: DadosDaMarca; qr: string | null }) {
  const tiras = 10
  const larguraUtil = 2480 - 2 * 130
  return (
    <Pagina estilo={{ justifyContent: "space-between", alignItems: "stretch", padding: "150px 130px 120px" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Cabecalho largura={2100} d={d} esquerda="BRASÍLIA · DF" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <Chamada texto="Compre e venda" tamanho={300} />
        <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 78, letterSpacing: 6 }}>EM BRASÍLIA, POR SEÇÃO, COMO NO JORNAL</div>
      </div>
      <div style={{ display: "flex", gap: 60 }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <Caixa titulo="Para procurar" texto="Escolha a seção e fale com o anunciante pela página do anúncio. De graça e sem cadastro." tamanho={60} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <Caixa titulo="Para anunciar" texto={`Crie a conta e pague pelo Pix: a partir de ${d.preco} por ${d.dias} dias. Sem taxa sobre a venda.`} tamanho={60} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 80 }}>
        <Qr qr={qr} lado={640} />
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 80, letterSpacing: 6 }}>APONTE A CÂMERA</div>
          <Endereco d={d} tamanho={100} />
          <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 56, letterSpacing: 4 }}>OU LEVE UMA TIRA »</div>
        </div>
      </div>
      <div style={{ display: "flex", borderTop: `4px dashed ${TINTA}` }}>
        {Array.from({ length: tiras }, (_, i) => (
          <Tira key={i} d={d} largura={larguraUtil / tiras} altura={760} primeira={i === 0} />
        ))}
      </div>
    </Pagina>
  )
}

function Panfleto({ d, qr }: { d: DadosDaMarca; qr: string | null }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 1240, height: 1754, padding: "100px 90px" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Cabecalho largura={1000} d={d} esquerda="BRASÍLIA · DF" direita="POR SEÇÃO, COMO NO JORNAL" />
      </div>
      <Chamada texto="Compre e venda na sua cidade" tamanho={130} />
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Paragrafo texto="Procure de graça e sem cadastro." tamanho={46} />
        <Paragrafo texto={`Anuncie a partir de ${d.preco} por ${d.dias} dias, pago por Pix.`} tamanho={46} />
        <Paragrafo texto="Sem taxa sobre a venda." tamanho={46} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 44, borderTop: `6px solid ${TINTA}`, paddingTop: 36 }}>
        <Qr qr={qr} lado={380} />
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", fontFamily: OSWALD, fontWeight: 600, fontSize: 36, letterSpacing: 3 }}>APONTE A CÂMERA</div>
          <Endereco d={d} tamanho={48} />
        </div>
      </div>
    </div>
  )
}

function Panfletos({ d, qr }: { d: DadosDaMarca; qr: string | null }) {
  const corte = `4px dashed ${TINTA}`
  const linha = (de: "cima" | "baixo") => (
    <div style={{ display: "flex", borderTop: de === "baixo" ? corte : "none" }}>
      <Panfleto d={d} qr={qr} />
      <div style={{ display: "flex", borderLeft: corte }}>
        <Panfleto d={d} qr={qr} />
      </div>
    </div>
  )
  return (
    <Pagina estilo={{ justifyContent: "flex-start" }}>
      {linha("cima")}
      {linha("baixo")}
    </Pagina>
  )
}

/** O endereço do QR Code da peça, ou nada (RN-310, RN-320). */
export function enderecoDoQr(peca: PecaDaMarca, d: DadosDaMarca): string | null {
  const desenho = peca.desenho
  switch (desenho.tipo) {
    case "postagem":
    case "story":
    case "postagem-deitada":
      return d.url
    case "secao":
      return cadernoDaSecao(d, desenho.secao)
    case "indice":
    case "cartaz-mural":
    case "panfletos":
      return cadernoDeBrasilia(d)
    case "carrossel":
      return desenho.pagina === paginasDoCarrossel(desenho.qual) ? cadernoDeBrasilia(d) : null
    default:
      return null
  }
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
    case "secao":
      return <PecaDaSecao slug={desenho.secao} emPe={desenho.emPe} d={d} qr={qr} />
    case "indice":
      return <Indice d={d} qr={qr} />
    case "carrossel":
      return <Carrossel qual={desenho.qual} pagina={desenho.pagina} d={d} qr={qr} />
    case "cartaz-mural":
      return <CartazMural d={d} qr={qr} />
    case "panfletos":
      return <Panfletos d={d} qr={qr} />
  }
}
