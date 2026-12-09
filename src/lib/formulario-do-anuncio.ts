// APRESENTAÇÃO — leitura do formulário do anúncio, usada por "Novo anúncio", "Editar" e pelo anúncio antes da conta (feature 032).
// Fica fora dos arquivos "use server", que só podem exportar funções assíncronas.

import { z } from "zod"
import { ALINHAMENTOS, type ConteudoDoAnuncio, ESTILOS_DE_TITULO, MOLDURAS } from "@/domain/anuncio/anuncio"
import { checkbox, codigoIbge, reaisOpcional, texto, umDe } from "./formularios"

export const schemaAnuncio = z.object({
  categoriaId: texto,
  uf: texto,
  cidadeCodigo: codigoIbge,
  titulo: texto,
  texto: texto,
  preco: reaisOpcional(),
  moldura: umDe(MOLDURAS, "Escolha a moldura."),
  estiloTitulo: umDe(ESTILOS_DE_TITULO, "Escolha o estilo do título."),
  alinhamento: umDe(ALINHAMENTOS, "Escolha o alinhamento."),
  estrelas: checkbox,
})

export function conteudoDe(dados: z.infer<typeof schemaAnuncio>): ConteudoDoAnuncio {
  return {
    categoriaId: dados.categoriaId,
    uf: dados.uf,
    cidadeCodigo: dados.cidadeCodigo,
    titulo: dados.titulo,
    texto: dados.texto,
    precoCentavos: dados.preco,
    estilo: { moldura: dados.moldura, estiloTitulo: dados.estiloTitulo, alinhamento: dados.alinhamento, estrelas: dados.estrelas },
  }
}

export const schemaPlano = z.object({
  planoCodigo: texto,
  dias: z
    .string()
    .optional()
    .transform((v) => Number(v ?? 0)),
  // Feature 017 (RF-172, RF-173): Pix ou dias do banco; sem o campo, Pix, como antes.
  forma: z
    .string()
    .optional()
    .transform((v): "PIX" | "BANCO" => (v === "BANCO" ? "BANCO" : "PIX")),
})
