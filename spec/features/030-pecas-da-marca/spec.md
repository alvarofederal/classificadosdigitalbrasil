# 030 · Peças da marca para divulgação

*Pedido do Álvaro em 2026-12-01.*

## Spec

**Problema.** Para divulgar o site nas redes, o Álvaro precisa de logo, foto de perfil, capas e postagens nos tamanhos de cada rede. Hoje só existem as peças de cada anúncio (feature 020) e a Edição da semana (feature 028). Não há nenhuma peça da marca, e o endereço novo (`classificadosdigitaisbr.com.br`, feature 029) ainda não aparece em material nenhum.

**Pedido.** "Cria uma página, e coloca no menu do ADMIN, imagens, logos para a divulgação, tipo com iniciais, como CDB, uma logo centralizada, uma redonda uma quadrada, coloca com o nome Classificados acima e Digitais do Brasil abaixo como já tinha feito, mas imagens para propagandas nas redes sociais, instagram, youtube, linkedin, cria primeira postagem no feed, e cria capa, coisas do tipo, uma página top e completa para fazer propagandas. Com o novo endereço."

| ID | Requisito |
|---|---|
| RF-310 | Painel → Divulgação, só para o administrador, reúne as peças da marca para baixar e os textos prontos para as redes. |
| RF-311 | Logos: o nome (CLASSIFICADOS em cima, DIGITAIS DO BRASIL embaixo, de ponta a ponta, como no cabeçalho do site) na horizontal, quadrado e redondo, e a sigla CDB quadrada e redonda. Cada um em tinta preta no branco e em negativo (branco no preto). |
| RF-312 | Instagram: foto do perfil, três postagens do feed (apresentação, como anunciar, para quem procura), story e quatro capas de destaque. |
| RF-313 | YouTube: banner do canal e foto do perfil. LinkedIn: capa da página, capa do perfil pessoal e postagem. Facebook: capa e postagem. |
| RF-314 | Capas dos cinco vídeos dos roteiros: em pé, para Reels e stories (1080 × 1920), e deitadas, para miniatura do YouTube (1280 × 720). |
| RF-315 | Textos prontos para copiar: bio do Instagram, legenda da primeira postagem, descrição do canal do YouTube e "Sobre" do LinkedIn e do Facebook. |
| RF-316 | Cada peça também sai em SVG, vetorizada, para gráfica, faixa, adesivo e banner grande: botão "Vetor" ao lado do "Baixar". *(Pedido do Álvaro no mesmo dia: "melhora a imagem, para ficar vetorizada".)* |

| ID | Regra |
|---|---|
| RN-310 | Toda peça e todo texto usam o endereço do site (RNF-07, RN-300) e o preço inicial dos planos à venda, lido na hora. |
| RN-311 | As peças seguem o design system: papel branco, tinta preta, Anton, Oswald e PT Serif. Os textos são objetivos, sem slogan. |
| RN-312 | O logo redondo e a sigla redonda têm fundo transparente fora do círculo. As fotos de perfil são quadradas, com o desenho dentro do círculo que a rede recorta. |
| RN-313 | No banner do YouTube, o texto fica dentro da área que aparece em todos os aparelhos (1546 × 423, no centro). Nas capas do LinkedIn, o texto fica longe do canto de baixo à esquerda, que a foto do perfil cobre. Na do Facebook, fica no centro, que o celular não corta. |
| RN-314 | As imagens ficam num endereço público, `/marca/<arquivo>.png`, guardadas em cache por 1 hora. Um arquivo fora do catálogo dá "não encontrado". |
| RN-315 | A bio do Instagram tem no máximo 150 caracteres, o limite da rede. |
| RN-316 | No SVG, as letras viram desenho (não dependem de fonte instalada) e o QR Code também é vetor. O SVG fica em `/marca/<arquivo>.svg`, com o mesmo nome do PNG. Sem a fonte do Google, o SVG responde "indisponível" em vez de sair sem letras. |

**Tamanhos.**

| Peça | Tamanho |
|---|---|
| Logo horizontal | 2000 × 800 |
| Logo quadrado, sigla quadrada, fotos de perfil | 1080 × 1080 |
| Logo redondo, sigla redonda | 1080 × 1080, transparente fora do círculo |
| Postagem do Instagram | 1080 × 1350 |
| Story, capa de destaque, capa de Reels | 1080 × 1920 |
| Banner do YouTube | 2560 × 1440 |
| Miniatura do YouTube | 1280 × 720 |
| Capa da página do LinkedIn | 1128 × 191 |
| Capa do perfil do LinkedIn | 1584 × 396 |
| Postagem do LinkedIn e do Facebook | 1200 × 630 |
| Capa do Facebook | 1640 × 624 |

**Critérios de aceite.**

- Em Painel → Divulgação aparecem os grupos Logos, Instagram, YouTube, LinkedIn, Facebook, Capas dos vídeos e Textos prontos. Cada imagem tem prévia, tamanho e botão de baixar. Cada texto tem botão de copiar.
- As imagens que trazem endereço mostram `classificadosdigitaisbr.com.br`, e o QR Code leva a ele.
- `/marca/logo.png` abre sem login. `/marca/nao-existe.png` dá "não encontrado".
- Quem não é administrador não abre Painel → Divulgação.

## Plano

- **Catálogo (`lib/marca.ts`).** A lista das peças, cada uma com o arquivo, o rótulo, o grupo, o tamanho, o desenho e a variante, e os textos prontos montados com o endereço e o preço. É apresentação, como `lib/cabecalho.ts`: não há regra de negócio nova.
- **Imagens (`app/marca/[arquivo]/route.tsx` e `app/marca/desenhos.tsx`).** Usam a mesma técnica do kit (feature 020) e da Edição (feature 028): `next/og`, com as fontes do Google carregadas só com as letras usadas.
  - Peças de montar: o nome de ponta a ponta, a sigla, o fio duplo, a caixa com moldura, o QR Code e o endereço.
  - DIGITAIS DO BRASIL se espalha na largura de CLASSIFICADOS, letra a letra, como no site (RN-232).
- **Endereço público com cache (ADR-32).** As peças não têm nada de ninguém. No endereço público, a imagem abre direto no navegador ou no celular, e o cache da Vercel poupa o servidor.
- **Página (`app/painel/divulgacao`).** O `proxy.ts` e o layout do Painel já exigem o administrador (ADR-04). A prévia de cada imagem guarda a proporção dela. Os botões são os do kit: baixar, e compartilhar onde o aparelho aceita arquivo.
- **Menu.** Entra "Divulgação" no Painel, depois de "Configurações".
- **SVG (RF-316).** O `next/og` só entrega PNG. O motor que ele usa por dentro, o Satori, desenha em SVG, mas o `next/og` não o oferece. Por isso o `satori` entra como dependência, fixo na 0.63.2 (de 20/10/2026), e desenha as mesmas peças em SVG. O QR Code vai como SVG dentro do SVG.
- **Sem mudança no banco.**

## Tarefas

- [x] T-350 Catálogo das peças e textos prontos, com testes (RF-310 a RF-315, RN-310, RN-314, RN-315) *(`lib/marca.ts`; 9 testes em `tests/unit/marca.test.ts`)*
- [x] T-351 Desenhos: nome, sigla, logos e fotos de perfil (RF-311, RN-311, RN-312)
- [x] T-352 Desenhos: postagens, story, destaques e capas dos vídeos (RF-312, RF-314)
- [x] T-353 Desenhos: banner do YouTube, capas do LinkedIn e do Facebook e postagem deitada (RF-313, RN-313)
- [x] T-354 Página Painel → Divulgação e item no menu (RF-310, RF-315)
- [x] T-355 Testes, typecheck, build e conferência no navegador: cada imagem aberta e olhada, no computador e no celular *(2026-12-01: 440 testes, typecheck e `next build`. No `next dev` com o banco local: as 38 imagens carregam, `/marca/nao-existe.png` dá 404, e a página sem login leva ao "entrar". Achados e corrigidos na conferência: a moldura da sigla quadrada encolhia, o título da 1ª postagem saía da página e as postagens 2 e 3 punham a tarja ao lado dos passos (ver ADR-32). No celular (375 px), sem rolagem para o lado. O endereço nas imagens locais é `localhost:3000`; no ar, o do site.)*
- [x] T-357 SVG de cada peça e botão "Vetor" (RF-316, RN-316) *(2026-12-01: as 38 peças respondem em SVG, com as letras em desenho e sem `<text>`, e com o QR em vetor. Conferidas lado a lado no navegador; `nao-existe.svg` dá 404. 441 testes.)*
- [x] T-356 Publicar com o OK do Álvaro e conferir no ar *(OK dado em 2026-12-01: "Pode publicar junto", com o domínio próprio. Publicado às 23h32 com o commit `886dd53` e no ar às 23h34. Conferido: `/marca/logo.png`, `/marca/logo.svg` e `/marca/instagram-story.png` respondem 200, com o tipo certo; `/marca/nao-existe.png` dá 404; a 1ª postagem mostra `classificadosdigitaisbr.com.br`; Painel → Divulgação sem login leva ao "entrar".)*
