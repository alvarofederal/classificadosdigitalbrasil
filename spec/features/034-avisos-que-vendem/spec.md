# 034 · Avisos que vendem

*Fase 2 do plano de conversão, aprovada pelo Álvaro em 2026-12-09 ("Pode começar"). A 033 entrou antes (visitas do site no Painel).*

## Spec

**Problema.** O site não lembra quem parou no meio nem ajuda o anúncio que não está dando resultado:
- quem cria o anúncio e não paga o Pix some sem lembrete;
- quem cria a conta, inclusive pelo caminho da 032, e não publica, também;
- o anúncio que está no ar sem receber mensagem não recebe nenhuma dica;
- o aviso de vencimento conta as visitas, mas não as mensagens.

| ID | Requisito |
|---|---|
| RF-350 | "Falta o Pix": quem criou o anúncio e não pagou recebe, uma vez, um e-mail com o botão para pagar na tela do anúncio. |
| RF-351 | "Anúncio parado": o anúncio no ar há 5 dias ou mais, sem mensagem nos últimos 5 dias, recebe, uma vez por prazo, um e-mail com as visitas e sugestões. As sugestões são baixar o preço (o antigo aparece riscado), pôr fotos (quando o plano não tem) e divulgar com o kit do anúncio. |
| RF-352 | "Conta sem anúncio": a conta confirmada há pelo menos 1 dia e sem nenhum anúncio recebe, uma vez, um e-mail para escrever o anúncio. Se tiver dias no banco, o e-mail diz quantos e que o anúncio vai ao ar sem pagar. |
| RF-353 | O aviso de vencimento passa a dizer também quantas mensagens o anúncio recebeu. |
| RF-354 | Os avisos saem na rodada diária, junto com o aviso de vencimento. |

| ID | Regra |
|---|---|
| RN-350 | "Falta o Pix" vale para o anúncio aguardando pagamento que nunca foi ao ar, criado há pelo menos 6 horas e no máximo 7 dias. |
| RN-351 | "Anúncio parado" só sai quando faltam mais de 36 horas para o fim do prazo, porque o aviso de vencimento cuida do fim. Não vale para o anúncio sem prazo do administrador. |
| RN-352 | "Conta sem anúncio" vale para a conta de anunciante ativa, confirmada entre 1 e 14 dias atrás, sem nenhum anúncio, em nenhuma situação. |
| RN-353 | Cada aviso sai uma vez: o do Pix, uma vez por anúncio; o da conta, uma vez por conta; o do parado, uma vez por prazo. A marca é gravada antes do envio e sai se o envio falhar, para tentar de novo na rodada seguinte (como RN-120 e RN-121). |
| RN-354 | Conta desativada ou e-mail de teste não recebem, e a marca fica (como RN-122). |
| RN-355 | No máximo 100 e-mails de cada aviso por rodada. |
| RN-356 | Da conta, a carta usa só o primeiro nome. O pagamento é sempre pelo site: o e-mail diz que o Classificados não pede Pix por mensagem, e-mail ou telefone (RN-125). |
| RN-357 | Sem servidor de e-mail, nada é enviado nem marcado (RF-122). |

**Critérios de aceite.**
- Um anúncio criado ontem e não pago recebe, na rodada seguinte, o e-mail "falta o Pix", e só uma vez.
- Um anúncio no ar há 6 dias, sem mensagens, recebe o e-mail do parado. Se renovar, pode receber de novo no prazo seguinte.
- Uma conta confirmada anteontem, sem anúncio e com o presente no banco, recebe o e-mail com os dias.
- O aviso de vencimento de um anúncio com 3 mensagens diz "3 mensagens".

## Plano

- **Marcas.** No padrão da feature 012: `anuncios.avisoDePixPendenteEm`, `anuncios.avisoDeParadoPara` (o fim de prazo avisado) e `usuarios.avisoSemAnuncioEm`, gravadas por atualização condicionada, para só uma rodada mandar cada aviso. Migration `20261212120000_avisos_que_vendem`, aplicada no deploy.
- **Domínio** (`domain/anuncio/avisos-que-vendem.ts`): os prazos e as três cartas. O aviso de vencimento ganha as mensagens.
- **Aplicação**: a porta `AvisosQueVendemRepository` e o `AvisosQueVendemUseCase`, com três rodadas no mesmo jeito do `AvisarVencimentosUseCase`. `AnuncioAVencer` passa a ter `mensagens`.
- **Infraestrutura**: `PrismaAvisosQueVendemRepository`; o `aVencer` passa a contar as mensagens. `EnderecosDoSite.novoAnuncio()`.
- **Rota**: `/api/tarefas/vencimentos` roda também os avisos que vendem, separados, para a falha de um não parar o outro. No plano da Vercel, o agendador roda uma vez por dia (9h de Brasília).
- **Sem tela nova.**

## Tarefas

- [x] T-390 Spec
- [x] T-391 Prazos e cartas no domínio; aviso de vencimento com as mensagens, com testes (RF-350 a RF-353, RN-350 a RN-352, RN-356)
- [x] T-392 `AvisosQueVendemUseCase` e a porta, com testes (RN-353 a RN-355, RN-357) *(10 testes em `tests/unit/avisos-que-vendem.test.ts`)*
- [x] T-393 Colunas, migration, repositório e rota diária (RF-354)
- [x] T-394 Testes, typecheck, build e uma rodada no banco local, com as cartas no terminal *(2026-12-12: testes, typecheck e `next build`; migration aplicada no MariaDB local. Numa rodada com casos montados — anúncio de ontem sem Pix, anúncio no ar há 6 dias sem mensagem, anúncio no ar com mensagem de anteontem e conta confirmada anteontem sem anúncio e com 7 + 7 dias —, saíram as três cartas certas, nenhuma para o anúncio com mensagem, e a segunda rodada não repetiu nada. Os casos foram apagados depois.)*
- [x] T-395 Publicar com o OK do Álvaro *(2026-12-12, às 15h17: a migration `20261212120000_avisos_que_vendem` rodou no deploy; as páginas responderam 200 e a rota diária respondeu 401 sem a chave)*
- [ ] T-396 Conferir a primeira rodada (2026-12-13, 9h) nos registros da Vercel
