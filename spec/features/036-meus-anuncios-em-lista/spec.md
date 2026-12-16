# 036 · Meus anúncios em lista

*Pedido do Álvaro em 2026-12-16. Continua a limpeza das telas da 035. O "destacar agora" passa a ser a 037; o score e a ordem por giro, a 038.*

## Spec

**Problema.** Em "Meus anúncios", o que a pessoa veio ver fica embaixo. Antes dos anúncios vêm dois quadros grandes, o banco de dias e os convites, com texto de explicação; no celular, o primeiro anúncio só aparece depois de uma tela inteira. Cada anúncio é um cartão com a prévia completa, até sete informações, um gráfico e três botões.

**Pedido.** "Meus anúncios, é outra tela que acho que tem que ter uma repaginada, para ficar mais limpa e organizada."

| ID | Requisito |
|---|---|
| RF-370 | Os anúncios aparecem em lista, um por linha: foto, situação e prazo, título, preço, seção e cidade, visitas e mensagens. Tocar na linha abre o anúncio. |
| RF-371 | Cada anúncio tem um botão só, o do próximo passo: pagar o Pix, pôr no caderno, renovar, divulgar ou ativar. Desativar e remover ficam na tela do anúncio. |
| RF-372 | O banco de dias e os convites viram uma linha no alto, com o saldo e quantos convites restam, que leva às páginas deles. As explicações ficam nessas páginas. |
| RF-373 | Os vencidos ficam em *Expirados*, no fim, numa parte que abre e fecha, com a quantidade à vista. |
| RF-374 | Quem ainda não tem anúncio vê só o convite a criar o primeiro, com os dias do banco, quando dão para publicar. |

| ID | Regra |
|---|---|
| RN-370 | Ordem da lista: primeiro o que espera pagamento, depois os que estão no ar, depois os desativados; em cada grupo, do mais novo para o mais antigo. Os expirados, do que venceu por último para o mais antigo. |
| RN-371 | O botão segue a situação. Pix em aberto: pagar. Aguardando sem Pix em aberto: pôr no caderno. No ar: divulgar; nos últimos 3 dias do prazo, renovar. Desativado: ativar. Expirado: renovar. |
| RN-372 | A mensagem nova aparece com destaque na linha e leva direto às mensagens. |
| RN-373 | *Expirados* começa fechado quando há outro anúncio na lista, e aberto quando só há vencidos. |
| RN-374 | O vencido mostra o dia em que venceu e até quando fica guardado; o prazo das mensagens só aparece quando há mensagem para ler (RN-182, RN-183). |

**Mudam com esta entrega.** RF-131: a lista mostra o total de visitas e as de hoje; as pessoas e o gráfico ficam na tela do anúncio. RF-140: na lista, só o botão de ativar; o de desativar fica na tela do anúncio. RF-170 e RF-250: o saldo e os convites em uma linha.

**Critérios de aceite.**
- No celular, o primeiro anúncio aparece na primeira tela.
- Cada anúncio tem um botão só, e ele leva à parte certa da tela do anúncio.
- Nenhuma informação do banco, dos convites ou das visitas se perde: está na página de cada um.
- Sem rolagem para o lado, no computador e no celular.

**Fora desta entrega.** Banco de dias, Convites, Meus dados e a lista de anúncios do Painel.

## Plano

- **Domínio.** `domain/anuncio/lista.ts`: a ordem da lista (RN-370) e o próximo passo de cada anúncio (RN-371).
- **Apresentação.** `minha-conta/page.tsx` monta a lista; `_componentes/linha-do-anuncio.tsx` é uma linha. `SecaoDobravel` (035) serve aos Expirados. Saem `VisitasNaLista` e `CaixaDeConvites`, que só a tela antiga usava.
- **Sem mudança no banco, nas consultas nem nas ações do servidor.**

## Tarefas

- [x] T-410 Spec
- [x] T-411 Ordem e próximo passo no domínio, com testes (RN-370, RN-371)
- [x] T-412 Lista, linha do alto, Expirados e tela vazia (RF-370 a RF-374, RN-372 a RN-374)
- [x] T-413 Testes, typecheck, build e conferência no navegador, computador e celular
- [x] T-414 Publicar com o OK do Álvaro (2026-12-16, 16h23; commit `762d19a`, sem migration; páginas públicas e a barreira do login conferidas no ar)
- [ ] T-415 Conferir a tela no ar, com a conta do Álvaro
