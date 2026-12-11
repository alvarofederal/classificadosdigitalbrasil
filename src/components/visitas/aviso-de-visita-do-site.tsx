"use client"

// APRESENTAÇÃO — avisa cada página do site aberta (feature 033: RF-340, RN-342).
// Fica no layout raiz: a cada troca de página, um aviso. Quem não roda JavaScript (a maioria dos robôs) não chega aqui.

import { usePathname } from "next/navigation"
import { useEffect } from "react"
import { INTERVALO_ENTRE_AVISOS_DA_MESMA_PAGINA_MS, paginaContaComoVisita } from "@/domain/site/visitas-do-site"

const PREFIXO = "cdb_pagina_"

export function AvisoDeVisitaDoSite() {
  const caminho = usePathname()
  useEffect(() => {
    if (!caminho || !paginaContaComoVisita(caminho)) return
    const marca = `${PREFIXO}${caminho}`
    const agora = Date.now()
    try {
      // RN-342: recarregar a mesma página só conta de novo depois de 30 minutos, neste navegador.
      const ultimo = Number(sessionStorage.getItem(marca))
      if (ultimo && agora - ultimo < INTERVALO_ENTRE_AVISOS_DA_MESMA_PAGINA_MS) return
      sessionStorage.setItem(marca, String(agora))
    } catch {
      // Armazenamento bloqueado: avisa assim mesmo; o servidor limita por pessoa e dia.
    }
    fetch("/api/visitas/site", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caminho }),
      keepalive: true,
      credentials: "same-origin",
    }).catch(() => {})
  }, [caminho])
  return null
}
