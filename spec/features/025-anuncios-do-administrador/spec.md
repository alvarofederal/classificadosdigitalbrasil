# 025 · Anúncios do administrador: sem limite, de graça e sem prazo

*Pedido do Álvaro em 2026-11-27, com as decisões dadas no mesmo dia.*

## Spec

**Problema.** A conta de administrador não cria anúncio: a área "Minha conta" é só do anunciante, e o Painel não tem "Novo anúncio". O Painel só publica de graça um anúncio que já existe ("Publicar como cortesia", de 1 a 365 dias). O dono do site precisa anunciar quanto quiser, sem pagar.

**Pedido.** "Eu sou o ADMIN e o dono dessa por... Eu tenho que fazer anúncios infinitos e de graça!!! Arruma isso pra mim!!!!"

**Decisões do Álvaro (perguntas com opções).**

- Os anúncios são criados **no Painel**, com o botão "Novo anúncio", na conta de administrador.
- O anúncio **não vence**: fica no caderno até ele desativar ou remover.
- Vale **qualquer plano**, até Vitrine.
- **Dentro do mesmo plano, quem pagou vem primeiro** no caderno.

| ID | Requisito |
|---|---|
| RF-260 | O menu do Painel ganha "Novo anúncio". O administrador escreve o anúncio no mesmo editor do anunciante, escolhe o plano entre todos (Simples, Com foto, Destaque, Vitrine) e salva; o anúncio entra no caderno na hora, sem Pix e sem prazo, na conta dele. |
| RF-261 | Depois de salvar, abre a tela do anúncio no Painel, com o aviso de que ele está no caderno, para subir as fotos, editar, desativar, ativar ou remover. |
| RF-262 | O anúncio sem prazo mostra "sem prazo" no lugar da data: na página pública, na lista e na tela do anúncio no Painel. |
| RF-263 | Em Painel → Anúncios, o filtro "Só os meus" mostra só os anúncios da conta do administrador. |
| RF-264 | Em "Publicar como cortesia", o anúncio do próprio administrador tem a opção "Sem prazo". O anúncio sem prazo também pode voltar a ter dias pela mesma cortesia. |
| RF-265 | O aviso por e-mail de mensagem nova num anúncio do administrador leva à tela do anúncio no Painel ("Ver a mensagem no Painel"), e não a "Minha conta". |

| ID | Regra |
|---|---|
| RN-260 | Não há limite de quantidade nem cobrança: cada anúncio do administrador fica registrado como cortesia, de valor zero, sem prazo. |
| RN-261 | "Sem prazo" só vale para anúncio da conta do administrador que publica. Anúncio de anunciante ou de parceiro continua com 1 a 365 dias na cortesia. |
| RN-262 | O anúncio sem prazo não vence: não recebe o e-mail de vencimento (feature 012), não vira expirado e não é apagado pela rodada diária (feature 018). Sai do caderno só quando o administrador desativa ou remove. |
| RN-263 | Os planos seguem na ordem de sempre (RN-50). Dentro do mesmo plano, os anúncios pagos vêm antes dos sem prazo. A Vitrine é o topo da seção, então quem pagou Vitrine fica acima de um Vitrine do administrador. |
| RN-264 | Desativar o anúncio sem prazo não deixa prazo correndo; ativar põe de volta no caderno, ainda sem prazo. |
| RN-265 | Trocar "sem prazo" por dias, na cortesia, conta os dias a partir de agora. |
| RN-266 | Os dados para o Google do anúncio sem prazo não levam data de validade do preço. |

**Critérios de aceite.**

- No Painel, "Novo anúncio" abre o editor; salvar põe o anúncio no caderno na hora, sem Pix, com "sem prazo".
- O administrador cria quantos anúncios quiser, em qualquer plano, e não paga nada.
- O anúncio sem prazo aparece na seção da cidade, abaixo dos pagos do mesmo plano, e acima dos planos menores.
- A rodada diária não avisa vencimento nem apaga o anúncio sem prazo.
- "Só os meus" em Painel → Anúncios lista só os anúncios dele.
- Cortesia de anúncio de outra pessoa não oferece "Sem prazo", e o pedido feito por fora é recusado.

## Plano

- **Domínio** `src/domain/anuncio/sem-prazo.ts`: `FIM_SEM_PRAZO` (1º de janeiro do ano 9000, UTC), `ehSemPrazo(expiraEm)` e `DIAS_SEM_PRAZO = 0` (a cortesia de 0 dias é a sem prazo). `fimQueContaNaRenovacao` devolve nulo para o sem prazo (RN-265). Puro.
- **Por que uma data e não "sem data"**: tudo o que decide o que está no ar compara `expiraEm` com agora (caderno, contagens, sitemap, vitrine, vencimento, rodada dos vencidos). Com a data no ano 9000, nada disso muda e o anúncio fica no ar; com a data vazia, cada um desses filtros teria de mudar. Ver ADR-26.
- **Ordem (RN-263)**: coluna `anuncios.semPrazo` (verdadeiro ou falso), gravada pelo repositório a partir da data, sempre que grava o anúncio. A ordem do caderno passa a ser plano, depois pagos antes dos sem prazo, depois quem vence por último. A consulta da vitrine (`vitrine`, hoje sem tela que a use: a Vitrine aparece como topo da seção) ganhou a mesma regra, para não voltar errada se for usada de novo.
- **Pagamento**: `ConfirmarPagamentoUseCase` lê a cobrança de 0 dias como sem prazo e só a aceita como cortesia. `PublicarCortesiaUseCase` ganha `semPrazo` e confere que o anúncio é da conta do administrador (RN-261).
- **Caso de uso** `CriarAnuncioDoAdministradorUseCase` (`application/use-cases/anuncios/anuncio-do-administrador.ts`): confere o conteúdo como o do anunciante, aceita qualquer plano do catálogo, grava o anúncio na conta do administrador e o publica como cortesia sem prazo, pelo mesmo caminho da cortesia.
- **Aviso de mensagem (RF-265)**: `EnderecosDoSite.mensagensNoPainel(id)`; `AvisarMensagemNovaUseCase` usa esse endereço quando o dono é administrador, e a carta diz "Ver a mensagem no Painel".
- **Banco** (migration `20261127000000_anuncio_sem_prazo`): só acrescenta `anuncios.semPrazo`, falso para todos os anúncios que já existem.
- **Apresentação**: `/painel/anuncios/novo` com o `EditorAnuncio` (os planos sem preço e sem dias), "Novo anúncio" no menu do Painel, "sem prazo" nas telas (RF-262), "Só os meus" na lista (RF-263), "Sem prazo" na cortesia do anúncio dele (RF-264), dados para o Google sem `priceValidUntil` (RN-266).
- **ADR-26** em `02-plan.md`.

## Tarefas

- [x] T-300 Domínio: sem prazo e renovação a partir de agora, com testes (RN-262, RN-264, RN-265) *(`src/domain/anuncio/sem-prazo.ts`; `fimQueContaNaRenovacao` devolve nulo para o sem prazo)*
- [x] T-301 Pagamento: cortesia sem prazo só para o anúncio do administrador, com testes (RF-264, RN-260, RN-261) *(a confirmação recusa 0 dias fora da cortesia com `SEM_PRAZO_SO_NA_CORTESIA`; a cortesia recusa o sem prazo de outra conta com `SEM_PRAZO_SO_DO_ADMIN`)*
- [x] T-302 Caso de uso do novo anúncio do administrador, com testes (RF-260, RN-260) *(`application/use-cases/anuncios/anuncio-do-administrador.ts`; aceita até plano fora de venda)*
- [x] T-303 Banco: coluna `semPrazo`, migration e a ordem do caderno e da vitrine (RN-263) *(migration `20261127000000_anuncio_sem_prazo`, escrita à mão; no banco local, `prisma migrate diff` do banco para o esquema saiu vazio)*
- [x] T-304 Painel: "Novo anúncio", tela do anúncio, "Só os meus" e a cortesia sem prazo (RF-260, RF-261, RF-263, RF-264) *("Novo anúncio" no menu e no alto da lista; o editor mostra só os planos, sem preço e sem dias; na cortesia, "Sem prazo" aparece só no anúncio dele e esconde os dias)*
- [x] T-305 "Sem prazo" nas telas, dados para o Google e o link do aviso de mensagem (RF-262, RF-265, RN-266)
- [x] T-306 Testes, typecheck, build e conferência num banco local *(2026-11-27: 392 testes (16 novos em `tests/unit/anuncios-do-administrador.test.ts`), typecheck e `next build`. No `next dev` com o MariaDB local e uma sessão de administrador criada direto no banco (sem senha): o "Novo anúncio" do menu mostrou os quatro planos sem preço; salvar levou à tela do anúncio com o aviso, "no ar sem prazo", e no banco ficaram o fim em 1º/1/9000, `semPrazo` = 1 e a cortesia de valor zero e 0 dias, confirmada por ele; em Veículos de Brasília, o Com foto pago, depois os dois Simples pagos, e por último o Simples dele (RN-263); trocado para Vitrine pela cortesia sem prazo, ficou abaixo do Vitrine pago e acima dos outros planos; a página pública mostrou "no ar sem prazo"; "Só os meus" listou só o dele. Uma mensagem de teste gerou o aviso com "Ver a mensagem no Painel" e o link da tela dele no Painel (o servidor local precisou ser reiniciado para pegar a mudança do texto, porque o container fica guardado entre recargas). Sem erro no servidor. Dados de teste apagados e anúncios de exemplo devolvidos como estavam)*
- [x] T-307 Publicar com o OK do Álvaro e conferir no ar *(2026-11-27, por volta das 21h10, commit `00bc349`. O deploy de produção aplicou a migration `20261127000000_anuncio_sem_prazo` ("All migrations have been successfully applied"). No ar, em `classificadosdigitaisbrasil.vercel.app`: capa, Brasília/Veículos e o anúncio ZPC6KM com 200, este ainda com "no ar até 09/12/2026" e `priceValidUntil` (anúncio pago não mudou); `/painel/anuncios/novo` e "Só os meus" levando ao Entrar (307); a rodada diária sem o segredo com 401. O "Novo anúncio" logado só aparece com o login do Álvaro, que não é usado aqui. Achado na conferência: o endereço `classificadosdigitalbrasil.vercel.app` responde `DEPLOYMENT_NOT_FOUND` desde que o domínio de produção passou a ser `classificadosdigitaisbrasil.vercel.app`, há 5 dias; não foi mudança desta entrega)*
