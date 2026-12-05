# 031 · Mais peças para as redes

*Pedido do Álvaro em 2026-12-04: "Crie mais imagens para divulgação, para as redes sociais!!! Vamos alavancar essa plataforma na raça!!!"*

## Spec

**Problema.** A feature 030 deu a marca: logos, perfis, capas e três postagens de apresentação. Para crescer "na raça", sem anúncio pago, faltam três coisas:
- peças que falem com quem tem algo para vender numa seção (carro, imóvel, serviço);
- conteúdo que as pessoas salvem e passem adiante (dicas);
- material de papel para mural de padaria, igreja e condomínio (item 6.2 de `08-lancamento.md`).

| ID | Requisito |
|---|---|
| RF-320 | Para seis seções (Veículos, Imóveis, Serviços Profissionais, Empregos e Formação Profissional, Para Sua Casa, Celulares e Tablets), uma postagem para o feed (1080 × 1350) e uma imagem para o status (1080 × 1920), com o QR Code do caderno da seção em Brasília. |
| RF-321 | Uma postagem com o índice das seções do caderno, como o índice do jornal. |
| RF-322 | Carrossel "5 dicas para vender rápido": capa, cinco dicas e chamada final, sete imagens de 1080 × 1350. |
| RF-323 | Carrossel "Compre com segurança": capa, quatro cuidados e chamada final, seis imagens de 1080 × 1350. |
| RF-324 | Para imprimir, em A4 (2480 × 3508, 300 dpi): o cartaz de mural com dez tiras de destacar com o endereço, e a folha com quatro panfletos e linhas de corte. |
| RF-325 | Legendas prontas para os dois carrosséis e para as postagens de seção, na lista de textos prontos. |

| ID | Regra |
|---|---|
| RN-320 | O QR Code e o endereço de cada seção levam ao caderno da seção em Brasília. O endereço da seção é lido nas seções ativas; se a seção não estiver mais lá com esse nome, levam ao caderno de Brasília. |
| RN-321 | O índice mostra as seções ativas, na ordem do caderno, lidas na hora. Sem banco, mostra as seções iniciais. |
| RN-322 | As peças só prometem o que o site faz. Não dizem que anunciar é grátis. "Sem taxa sobre a venda" vale porque o site não intermedeia a venda (Termos). |
| RN-323 | As peças de imprimir têm margem para a impressora e, como todas, saem também em SVG (RF-316). |
| RN-324 | As peças novas entram no mesmo catálogo da 030, com PNG e SVG, cache de 1 hora e "não encontrado" fora do catálogo (RN-314, RN-316). |

**Critérios de aceite.**
- Painel → Divulgação ganha os grupos Seções, Carrosséis e Para imprimir, cada imagem com Baixar e Vetor.
- O QR da postagem de Veículos leva a `classificadosdigitaisbr.com.br/df/brasilia/veiculos`.
- O índice lista as seções ativas.
- O cartaz de mural e os panfletos saem em A4 com o endereço legível nas tiras.

## Plano

- **Catálogo (`lib/marca.ts`).** Ganha as seções divulgadas (nome, endereço, chamada e texto), os dois carrosséis (o texto de cada imagem) e as peças novas. `DadosDaMarca` passa a trazer as seções ativas, e o endereço de cada seção sai dali (RN-320, RN-321).
- **Desenhos (`app/marca/desenhos.tsx`).** Usam as mesmas peças de montar: cabeçalho, tarja, caixa, passo, rodapé com QR. Peças novas:
  - a tira de destacar, com o texto girado;
  - a linha de corte tracejada;
  - a página de carrossel, com o número e a seta para arrastar.
- **Rota.** A mesma (`/marca/<arquivo>`). Ela lê as seções ativas junto com os planos, e o QR de cada peça sai do endereço que a peça pede.
- **Sem mudança no banco.**

## Tarefas

- [x] T-360 Catálogo: seções, carrosséis, impressos e legendas, com testes (RF-320 a RF-325, RN-320, RN-321, RN-324) *(`lib/marca.ts`; 7 testes em `tests/unit/marca-031.test.ts`)*
- [x] T-361 Desenhos das seções (feed e status) e do índice (RF-320, RF-321)
- [x] T-362 Desenhos dos dois carrosséis (RF-322, RF-323)
- [x] T-363 Desenhos do cartaz de mural e dos panfletos (RF-324, RN-323)
- [x] T-364 Testes, typecheck, build e conferência de cada imagem no navegador *(2026-12-04: 448 testes, typecheck e `next build`. No `next dev` com o banco local, a página mostra 66 imagens, sem nenhuma quebrada, e os 28 SVG novos respondem 200; sem rolagem para o lado. As peças também foram desenhadas com o endereço real, num teste temporário, para conferir o tamanho do texto. Achados e corrigidos: o status das seções estava apertado, o acento do "RÁPIDO" encostava na linha de cima, as tiras do cartaz iam até a borda do papel, e o nome comprido das seções não cabia no rodapé, que passou a usar um nome curto.)*
- [x] T-365 Publicar com o OK do Álvaro e conferir no ar *(2026-12-04: "Pode publicar". Enviado às 21h04 (commit `04984ab`) e no ar às 21h05. Conferido em `classificadosdigitaisbr.com.br`: as 28 peças novas respondem 200 em PNG e em SVG, os cadernos das seis seções em Brasília (o destino de cada QR) respondem 200, e o índice lista as 18 seções ativas do banco de produção com o endereço novo. As peças da 030 seguem respondendo.)*
