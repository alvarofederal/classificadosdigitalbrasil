# 033 · Visitas do site no Painel

*Pedido do Álvaro em 2026-12-11: "E inclua no dashboard um contador de visitas, diárias, mensal e semanal, fico perdido sem saber se está tendo visitas." Feito antes dos avisos que vendem, que passam a ser a 034.*

## Spec

**Problema.** O Painel não diz se o site está recebendo gente. Hoje só as páginas de anúncio contam visitas (feature 013), e o número fica espalhado, anúncio por anúncio. A capa, o caderno da cidade, as seções, a Edição da semana e o Como funciona não contam nada.

| ID | Requisito |
|---|---|
| RF-340 | O site conta as visitas de todas as suas páginas, menos o Painel. |
| RF-341 | Painel → Resumo mostra, logo no topo, as visitas de hoje, dos últimos 7 dias e dos últimos 30 dias, cada uma com pessoas e páginas vistas, e também as visitas às páginas de anúncio no mesmo período. |
| RF-342 | Um gráfico de barras mostra as páginas vistas em cada um dos últimos 30 dias. Passar o dedo ou o mouse numa barra mostra o dia, as páginas e as pessoas. |
| RF-343 | O Resumo diz desde quando o site conta as visitas. |

| ID | Regra |
|---|---|
| RN-340 | A pessoa é a mesma chave da feature 013 (RN-131): um HMAC do IP e do navegador, com segredo, sem guardar o IP. Por ela, uma pessoa que abre 10 páginas no dia conta como 1 pessoa e 10 páginas. |
| RN-341 | Não contam: robôs e prévias de link (RN-130), o administrador logado e pedidos que não vêm de uma página do próprio site. |
| RN-342 | Um recarregamento da mesma página, no mesmo navegador, só conta de novo depois de 30 minutos. Cada pessoa soma no máximo 300 páginas por dia. |
| RN-343 | O dia é o de Brasília. "Últimos 7 dias" e "últimos 30 dias" incluem hoje. As pessoas do período são contadas uma vez, mesmo que voltem em dias diferentes. |
| RN-344 | Sem o segredo das visitas (`VISITAS_SEGREDO`), nada é contado, e o Resumo diz que a contagem está desligada. |

**Critérios de aceite.**
- Abrir a capa e o caderno de Brasília, sem estar logado como administrador, soma 1 pessoa e 2 páginas hoje no Resumo.
- Recarregar a mesma página logo em seguida não soma de novo.
- O administrador logado navegando no site não muda os números.

## Plano

- **Tabela `visitas_do_site`**: uma linha por dia e pessoa, com o total de páginas. Chave `(dia, chave)`, índice por dia. Somar usa o mesmo jeito da 013: primeiro soma na linha do dia, abaixo do limite; se nada mudou, cria a linha.
- **Domínio**: os períodos (hoje, 7 e 30 dias) e a série de 30 dias com zeros nos dias sem visita. As funções são puras e testadas.
- **Aplicação**: `RegistrarVisitaDoSiteUseCase` e `ResumoDasVisitasDoSiteUseCase`, com as portas novas `VisitasDoSiteRepository` e `VisitasDoSiteQuery`.
- **Infraestrutura**: o repositório e a consulta em `infrastructure/visitas.ts`, com SQL direto: contagem distinta por período, soma por dia e o primeiro dia.
- **Apresentação**:
  - a rota `POST /api/visitas/site`, que responde sempre 204, como a da 013;
  - o componente `AvisoDeVisitaDoSite` no layout raiz, que avisa a cada página aberta e pula o Painel;
  - a seção "Visitas do site" no Resumo, reaproveitando o gráfico da 013.
- **Banco**: migration `20261211120000_visitas_do_site`, aplicada no deploy.

## Tarefas

- [x] T-380 Domínio, casos de uso e portas, com testes (RN-340 a RN-344) *(8 testes em `tests/unit/visitas-do-site.test.ts`)*
- [x] T-381 Tabela, migration, repositório e consulta
- [x] T-382 Rota e aviso nas páginas do site (RF-340, RN-341, RN-342)
- [x] T-383 Seção "Visitas do site" no Resumo do Painel (RF-341 a RF-343)
- [x] T-384 Testes, typecheck, build e conferência com o banco local *(2026-12-11: testes, typecheck e `next build`; migration aplicada no MariaDB local.*
  - *Navegar por capa, Brasília, Brasília de novo e Veículos mandou 3 avisos: o recarregamento não contou.*
  - *O computador não tem `VISITAS_SEGREDO`, então nada foi gravado, e o Resumo mostrou o aviso de contagem desligada (RN-344).*
  - *O SQL foi conferido com um teste temporário contra o banco local: soma até o limite, "NO_LIMITE" depois dele, pessoas contadas uma vez por período, a série por dia e o primeiro dia.*
  - *Com essas linhas, o Resumo mostrou 2 pessoas e 4, 5 e 6 páginas em hoje, 7 e 30 dias, e o gráfico. As linhas e a sessão de teste foram apagadas.)*
- [x] T-385 Publicar com o OK do Álvaro e conferir no ar *(2026-12-12: "Pode publicar". Enviado às 13h51 (commit `58f6481`). O deploy aplicou a migration `20261211120000_visitas_do_site` ("All migrations have been successfully applied"). No ar:*
  - *capa, Brasília, Anunciar e Como funciona respondem 200;*
  - *a Edição da semana mandou o aviso de página para `/api/visitas/site` (204), sem erro no console.*
  - *O Resumo do Painel pede o login de administrador, e o Claude não entra com a senha do Álvaro. Fica com ele conferir os quadros e, se aparecer "contagem desligada", avisar: falta `VISITAS_SEGREDO` na Vercel. A primeira pessoa contada deve ser a conferência do Claude, pelo navegador do computador dele.)*
