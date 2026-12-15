// APRESENTAÇÃO — fotos escolhidas antes de o anúncio existir, guardadas só neste navegador (feature 035: RF-362, RN-363; ADR-34).
// Ficam no IndexedDB, já reduzidas. A tela do anúncio recém-criado as retira e envia ao álbum pelo caminho de sempre.

import { fotosGuardadasValem } from "@/domain/anuncio/passos"

const BANCO = "cdb"
const CAIXA = "fotos-do-anuncio"
const CHAVE = "novo"

interface Guardadas {
  em: number
  fotos: Array<{ nome: string; dados: Blob }>
}

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolver, rejeitar) => {
    const pedido = indexedDB.open(BANCO, 1)
    pedido.onupgradeneeded = () => pedido.result.createObjectStore(CAIXA)
    pedido.onsuccess = () => resolver(pedido.result)
    pedido.onerror = () => rejeitar(pedido.error)
  })
}

/** Uma transação por vez: a leitura com retirada é uma só, para duas abas não enviarem a mesma foto. */
async function usar<T>(modo: IDBTransactionMode, acao: (caixa: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const banco = await abrir()
  try {
    return await new Promise((resolver, rejeitar) => {
      const transacao = banco.transaction(CAIXA, modo)
      const pedido = acao(transacao.objectStore(CAIXA))
      transacao.oncomplete = () => resolver(pedido.result)
      transacao.onerror = () => rejeitar(transacao.error)
      transacao.onabort = () => rejeitar(transacao.error)
    })
  } finally {
    banco.close()
  }
}

const comoArquivos = (guardadas: Guardadas | undefined): File[] =>
  guardadas && fotosGuardadasValem(guardadas.em, Date.now()) ? guardadas.fotos.map((f) => new File([f.dados], f.nome, { type: f.dados.type })) : []

/** Troca o que estava guardado; lista vazia só apaga. Devolve se deu certo (há navegador que não deixa guardar). */
export async function guardarFotos(fotos: File[]): Promise<boolean> {
  try {
    const valor: Guardadas = { em: Date.now(), fotos: fotos.map((f) => ({ nome: f.name, dados: f })) }
    if (fotos.length > 0) await usar("readwrite", (caixa) => caixa.put(valor, CHAVE))
    else await usar("readwrite", (caixa) => caixa.delete(CHAVE))
    return true
  } catch {
    return false
  }
}

export async function lerFotosGuardadas(): Promise<File[]> {
  try {
    return comoArquivos(await usar<Guardadas | undefined>("readonly", (caixa) => caixa.get(CHAVE)))
  } catch {
    return []
  }
}

export async function retirarFotosGuardadas(): Promise<File[]> {
  try {
    const guardadas = await usar<Guardadas | undefined>("readwrite", (caixa) => {
      const pedido = caixa.get(CHAVE)
      caixa.delete(CHAVE)
      return pedido
    })
    return comoArquivos(guardadas)
  } catch {
    return []
  }
}
