// APRESENTAÇÃO — a foto antes de sair do navegador: formatos aceitos e redução (RF-16, ADR-05). Usado pelo álbum e pela criação em passos.

export const TIPOS_DE_FOTO = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]

const LADO_MAXIMO = 1600
const QUALIDADE_JPEG = 0.82

/** Alguns aparelhos não informam o tipo; nesse caso, quem confere é o serviço de fotos. */
export const ehFotoAceita = (arquivo: File) => !arquivo.type || TIPOS_DE_FOTO.includes(arquivo.type)

/** Lado maior ≤ 1600 px em JPEG. Se o navegador não decodifica o formato (HEIC fora do Safari), devolve o original. */
export async function reduzirFoto(arquivo: File): Promise<Blob> {
  try {
    const imagem = await createImageBitmap(arquivo, { imageOrientation: "from-image" })
    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(imagem.width * escala)
    canvas.height = Math.round(imagem.height * escala)
    canvas.getContext("2d")!.drawImage(imagem, 0, 0, canvas.width, canvas.height)
    imagem.close()
    const blob = await new Promise<Blob | null>((resolver) => canvas.toBlob(resolver, "image/jpeg", QUALIDADE_JPEG))
    return blob ?? arquivo
  } catch {
    return arquivo
  }
}
