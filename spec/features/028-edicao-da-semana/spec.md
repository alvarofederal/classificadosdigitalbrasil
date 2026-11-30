# 028 · Edição da semana

*Pedido do Álvaro em 2026-11-30. Item 6.1 de `08-lancamento.md`.*

## Spec

**Problema.** O desafio agora é trazer gente para o site. Em 2026-11-30, Brasília tinha 19 anúncios no ar, espalhados em 18 seções. Cada anúncio já tem o seu kit de divulgação (feature 020): imagem, texto e cartaz. Faltava algo que levasse o caderno inteiro para onde o comprador já está, como grupos de compra e venda, status do WhatsApp e murais de padaria, igreja e condomínio. A ideia vem do jornal: cada semana sai uma edição.

**Pedido.** "Pode começar", em resposta à sugestão da Edição da semana. As escolhas do Álvaro:

- Entram todos os anúncios no ar.
- Três formatos: imagem para grupos, imagem para o status e página A4.
- Sai a edição da cidade e a de cada seção.
- Qualquer pessoa pode baixar.

| ID | Requisito |
|---|---|
| RF-290 | Cada cidade tem a página "Edição da semana", aberta a qualquer pessoa. A página da cidade e a de cada seção levam até ela. |
| RF-291 | A edição sai em três formatos: imagem para grupos (1080 × 1350, em pé), imagem para o status (1080 × 1920) e página A4 para imprimir. Cada imagem tem os botões de baixar e de compartilhar com a imagem. |
| RF-292 | A edição sai da cidade inteira ou de uma seção só, escolhida na página. |
| RF-293 | A página traz um texto pronto da edição, para copiar ou mandar pelo WhatsApp. |

| ID | Regra |
|---|---|
| RN-290 | Entram os anúncios no ar na hora em que a edição é aberta, na ordem do caderno (RN-263). A edição da cidade segue as seções na ordem do caderno, com até 8 anúncios de cada uma, como a página da cidade. |
| RN-291 | A edição tem número e semana. A semana vai de domingo, 0h, a sábado, 23h59, na hora de Brasília. A nº 1 é a semana de 8/11/2026, o primeiro domingo do site no ar. |
| RN-292 | Cada imagem leva até 6 anúncios (grupos) ou 8 (status). Quando há mais, a edição sai em partes ("parte 1 de 3"), divididas por igual: 19 anúncios em imagens de 6 saem em 5, 5, 5 e 4. A edição leva no máximo 60 anúncios, e o A4 também. |
| RN-293 | De cada anúncio entra só o que a página pública mostra: título, começo do texto, preço e o último preço anterior maior que o atual, riscado (RF-273). Nada do dono (Art. 5). |
| RN-294 | O QR Code e o link da edição levam ao caderno no site: o da cidade, ou o da seção na edição de uma seção. |
| RN-295 | Sem anúncio no ar, a página diz isso e chama para anunciar, sem imagem e sem A4. Uma seção que não existe dá "não encontrado". |
| RN-296 | A edição não fica guardada: é montada na hora, com o que está no ar. |
| RN-297 | Na imagem, o espaço sem anúncio vira "Anuncie aqui", com o preço para anunciar. Pode ser a vaga ao lado do último anúncio ou as linhas que sobram numa seção com poucos anúncios. |

**Critérios de aceite.**

- Em `/df/brasilia/edicao`, a página mostra o número e a semana da edição, as imagens para grupos e para o status (em partes, se precisar), o A4 e o texto pronto.
- Ao escolher Veículos, imagens, A4 e texto mostram só Veículos, e o QR leva a `/df/brasilia/veiculos`.
- Numa cidade sem anúncio, a página diz que ainda não há anúncios e chama para anunciar.
- A imagem de uma parte que não existe e a de uma seção que não existe dão "não encontrado".

## Plano

- **Domínio** `domain/edicao/edicao.ts`, sem nada de fora:
  - `edicaoDaSemana(agora)`: o número e o começo e o fim da semana. Brasília está em UTC−3, sem horário de verão desde 2019.
  - `emPartes(itens, porParte)`.
  - `ANUNCIOS_POR_IMAGEM` e os limites.
  - `arquivoDaEdicao("grupo-2.png")`, que lê o nome do arquivo pedido.
  - `nomeDoArquivoDaEdicao`.
  - `textoDaEdicao`, o texto pronto.
- **Caso de uso** `MontarEdicaoDaSemanaUseCase` em `application/use-cases/publico/edicao-da-semana.ts`. Ele usa só o `ClassificadosQuery`:
  - edição da cidade: as seções com anúncio e `primeirosPorSecao` com até 8 de cada;
  - edição de uma seção: `anunciosDaCategoria`, primeira página, com até 60.
  
  Devolve a edição, a seção escolhida, as seções com anúncio (com a contagem) e os anúncios, cada um com o nome da seção.
- **Apresentação**:
  - Página `(site)/[uf]/[cidade]/edicao`, com `?secao=` para escolher a seção, imagens com baixar e compartilhar, link do A4 e texto pronto. A página não entra no Google (`noindex`), porque o conteúdo é o do caderno.
  - Imagens em `edicao/[uf]/[cidade]/[arquivo]` (`grupo-N.png`, `status-N.png`), com a mesma técnica do kit (next/og e as fontes Anton e PT Serif).
    - As caixas têm tamanho fixo, em 2 colunas.
    - O tamanho do texto de cada anúncio sai da conta da caixa (largura média das letras), um pouco abaixo do que cabe. Se passar, o texto perde espaço e o preço não.
    - O espaço que sobra vira "Anuncie aqui" (RN-297).
    - A carga das fontes passa a pedir cada letra uma vez só, porque a edição junta o texto de muitos anúncios.
  - A4 em `edicao/[uf]/[cidade]/a4`, com as caixas do caderno (`CaixaAnuncio`) em 3 colunas e a tarja de cada seção. O botão de imprimir é o do cartaz, com o rótulo "Imprimir".
  - `app/edicao/montar-edicao.ts` lê cidade e seção do endereço, para a página, as imagens e o A4. O QR de um endereço qualquer vem de `qrCodeEmDataUrl` em `lib/qrcode.ts`.
  - O link "Edição da semana" na página da cidade e na da seção, quando há anúncio no ar.
  - O `@lugar` da página da edição mostra a cidade, como a página da cidade (ADR-23).
- **Sem banco novo**: nenhuma coluna ou tabela muda (RN-296).
- **ADR-29** em `02-plan.md`: edição montada na hora, número pela semana e partes de tamanho fixo.

## Tarefas

- [x] T-330 Domínio da edição: número e semana, partes, nome do arquivo e texto pronto, com testes (RN-291, RN-292, RF-293) *(`domain/edicao/edicao.ts`; testes em `tests/unit/edicao-da-semana.test.ts`)*
- [x] T-331 Caso de uso que monta a edição da cidade e da seção, com testes (RF-292, RN-290, RN-292, RN-295) *(mesmo arquivo de testes; 13 testes ao todo)*
- [x] T-332 Imagens para grupos e para o status, em partes (RF-291, RN-292 a RN-294, RN-297)
- [x] T-333 Página da edição, com baixar, compartilhar e texto pronto, e os links na cidade e na seção (RF-290, RF-292, RF-293, RN-295)
- [x] T-334 A4 para imprimir (RF-291, RN-294)
- [x] T-335 Testes, typecheck, build e conferência num banco local *(2026-11-30: 424 testes, typecheck e `next build`. No `next dev` com o MariaDB local, os 17 anúncios de teste voltaram ao ar por alguns minutos (com um preço anterior no Gol) e depois foram devolvidos como estavam.*
  - *Edição da cidade: 3 partes de 6, 6 e 5 nas imagens para grupos e 3 no status, com a seção em cada caixa e o preço riscado.*
  - *Veículos: a tarja da seção, as 5 caixas e o "Anuncie aqui" nas linhas que sobram.*
  - *Pet, com 1 anúncio: a caixa na largura inteira e o "Anuncie aqui" grande.*
  - *O A4 em 3 colunas com a tarja de cada seção.*
  - *O texto pronto com as seções.*
  - *Respondem "não encontrado": parte que não existe, seção que não existe e o A4 de Goiânia, sem anúncio. A página de Goiânia diz que não há anúncios e chama para anunciar.*
  - *No celular (375 px), sem rolagem para o lado; nenhum erro no console.)*
- [x] T-336 Publicar com o OK do Álvaro e conferir no ar *(2026-11-30, por volta das 18h25, commit `d016ded`, junto com o `96c5840` das specs da 027. Sem migration. No ar, em `classificadosdigitaisbrasil.vercel.app`: a página `/df/brasilia/edicao` (edição nº 4, 19 anúncios, 4 partes para grupos e 3 para o status), as imagens, o A4, o link na página da cidade e o texto pronto. Respondem "não encontrado": parte que não existe, nome de arquivo errado e seção que não existe. Goiânia, sem anúncio, abre a página que chama para anunciar.*
  - *Achado ao conferir: com o endereço antigo de volta ao projeto, a Vercel passou a informar o antigo como domínio de produção. Os links, o QR Code, o texto pronto, o canonical e o mapa do site saíram com ele. Corrigido na T-337.)*
- [x] T-337 Um endereço só (RNF-07, ADR-30): os links usam sempre o endereço atual, mesmo se a Vercel informar o antigo *(`infrastructure/endereco-do-site.ts`, `lib/site.ts` e `container.ts`; testes em `tests/unit/endereco-do-site.test.ts`. A primeira versão fazia o antigo redirecionar ao atual; o Álvaro pediu para ficar só com o endereço novo, e o redirecionamento saiu. 429 testes, typecheck e build.)*
- [x] T-338 Com o OK do Álvaro: publicar a correção, tirar o endereço antigo do projeto na Vercel e conferir no ar que os links, o QR Code, o canonical e o mapa do site saem com o novo *(2026-11-30, por volta das 18h55, commits `b79138c` e `85dc349`. No ar: o canonical, o `robots.txt`, as 40 linhas do mapa do site, o texto pronto e o QR Code da imagem de status saem com `classificadosdigitaisbrasil.vercel.app`, sem nenhuma menção ao antigo. Quando o Claude foi tirar o endereço antigo, ele já não estava no projeto: o deploy novo não o recebeu, e `classificadosdigitalbrasil.vercel.app` responde 404 da Vercel (`DEPLOYMENT_NOT_FOUND`).)*
