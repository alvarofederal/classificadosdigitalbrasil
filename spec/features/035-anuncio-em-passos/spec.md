# 035 · Anúncio em passos e telas limpas

*Pedido do Álvaro em 2026-12-15. Entra antes do "destacar agora", que passou depois a ser a 037; o score e a ordem por giro, a 038 (a 036 é Meus anúncios em lista).*

## Spec

**Problema.** "Novo anúncio" mostra tudo numa tela só: dez campos, formatação, plano, banco de dias e várias frases de explicação. A tela do anúncio, depois de criado, também empilha tudo aberto, e o que mais interessa fica longe.

**Pedido.** "Acho que vamos ter que dar uma limpada nas telas, pois tem muita informação desnecessária. E acho que podemos fazer a criação do anúncio parecido com a forma que a OLX faz. Com um campo maior por página. Alterar disposições dos campos." Com a ordem das partes: Visitas (só ao detalhar e editar, não na criação), Texto e formatação, Álbum de fotos, Mensagens recebidas, Divulgar e Pagamento.

| ID | Requisito |
|---|---|
| RF-360 | Criar anúncio é em passos, um assunto por tela, com o campo grande: seção, cidade, título, texto, preço, formatação, fotos e publicar (plano e pagamento). A tela mostra em que passo a pessoa está. Vale para "Anunciar" sem conta, "Novo anúncio" e "Novo anúncio" do Painel. |
| RF-361 | "Continuar" e "Voltar" andam pelos passos; a tecla Enter e o botão de voltar do celular ou do navegador também. Nada do que foi escrito se perde ao voltar. |
| RF-362 | As fotos são escolhidas na criação, antes do pagamento, e sobem sozinhas para o álbum quando o anúncio é criado. |
| RF-363 | A tela do anúncio segue a ordem pedida: Visitas, Texto e formatação, Álbum de fotos, Mensagens recebidas, Divulgar e Pagamento. Cada parte abre e fecha, com o resumo ao lado do nome (quantas fotos, quantas mensagens). Vale em Minha conta e no Painel. |
| RF-364 | Os textos de explicação que repetem o que o botão ou o campo já diz saem da criação, da tela do anúncio, da escolha do plano e do kit de divulgação. |

| ID | Regra |
|---|---|
| RN-360 | Cada passo confere só o que é dele, com as mesmas regras do anúncio (RN-10): com erro, a pessoa não avança. A conferência que vale continua no servidor, ao publicar; se ele recusar um campo, a tela volta ao passo do campo. |
| RN-361 | A criação começa no primeiro passo que falta preencher. Quem vem de "Anunciar aqui", com seção e cidade, começa no título; quem volta com o anúncio guardado (feature 032) começa em "publicar". |
| RN-362 | Preço, formatação e fotos são opcionais. |
| RN-363 | As fotos escolhidas antes de o anúncio existir ficam só neste aparelho, por até 3 dias, como o anúncio guardado (RN-332). Saem daqui quando sobem para o álbum. |
| RN-364 | Escolher foto marca o plano com foto, e o passo das fotos diz o preço antes da escolha. A pessoa pode trocar o plano; num plano sem foto, a tela avisa que as fotos ficam de fora. |
| RN-365 | Ao mudar de passo, um segundo toque no mesmo lugar não publica o anúncio. |
| RN-366 | Na tela do anúncio, abre sozinho o que a pessoa precisa ver: o pagamento, quando o anúncio espera o Pix ou venceu; as mensagens, quando há mensagem nova; as visitas, quando o prazo está correndo. O link que aponta para uma parte (dos e-mails e da lista) abre essa parte. Logo depois de criar, as visitas não aparecem. |

**Critérios de aceite.**
- Cada passo mostra um assunto só, no computador e no celular, sem rolagem para o lado.
- "Continuar" sem preencher mostra o erro no próprio passo e não avança.
- Voltar do celular ou do navegador volta um passo, com tudo preenchido.
- Três fotos escolhidas na criação aparecem no álbum do anúncio sem a pessoa fazer mais nada.
- Anúncio escrito sem conta: depois do código, a pessoa cai no passo "publicar", com o texto e as fotos.
- A tela do anúncio no ar mostra as seis partes na ordem pedida. Sem estar no ar, Divulgar não aparece; antes da primeira publicação, nem as Visitas.

**Fora desta entrega.** Meus anúncios, Banco de dias, Convites e as telas do Painel que não são do anúncio.

## Plano

- **Domínio.** `domain/anuncio/passos.ts`: a ordem dos passos, os campos de cada um, os erros de um passo (a partir de `validarConteudo`), o primeiro passo que falta e o passo de um erro que veio do servidor.
- **Fotos antes do anúncio (ADR-34).** O álbum só aceita foto de anúncio que existe, e isso não muda. As fotos escolhidas, já reduzidas, ficam no IndexedDB do navegador; a tela do anúncio recém-criado as envia pelo caminho de sempre. `lib/fotos-no-navegador.ts` reduz (saiu do álbum); `lib/fotos-guardadas.ts` guarda e retira.
- **Apresentação.**
  - `NovoAnuncioEmPassos`: um formulário só, com todos os campos, mostrando um passo de cada vez. As ações do servidor e o esquema do formulário não mudam.
  - `EditorAnuncio` fica só para editar, com os campos numa tela.
  - `campos-do-anuncio.tsx`: a formatação e a prévia, usadas pelos dois.
  - `SecaoDobravel`: uma parte da tela que abre e fecha, e abre quando o endereço aponta para ela.
- **Sem mudança no banco nem nas ações do servidor.**

## Tarefas

- [x] T-400 Spec e ADR-34
- [x] T-401 Passos no domínio, com testes (RN-360 a RN-362)
- [x] T-402 Criação em passos nas três telas (RF-360, RF-361, RN-361, RN-365)
- [x] T-403 Fotos na criação, enviadas ao álbum depois (RF-362, RN-363, RN-364)
- [x] T-404 Tela do anúncio na ordem pedida, em Minha conta e no Painel (RF-363, RN-366)
- [x] T-405 Textos que sobram (RF-364)
- [x] T-406 Testes, typecheck, build e conferência no navegador, computador e celular (banco local; o envio ao Cloudinary foi simulado, e a primeira foto de verdade fica para a conferência no ar)
- [x] T-407 Publicar com o OK do Álvaro (2026-12-15, 10h04; commit `31656ef`, sem migration; os oito passos percorridos no ar, na tela de celular, sem criar anúncio)
- [ ] T-408 Conferir, no primeiro anúncio de verdade com foto, as fotos da criação no álbum
