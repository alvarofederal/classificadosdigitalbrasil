# 032 · Anúncio antes da conta

*Pedido do Álvaro em 2026-12-09. Fase 1 do plano de conversão: a 034 traz os avisos que vendem, a 037 o "destacar agora" e a 038 o score e a ordem por giro (a 033 virou as visitas do site no Painel, a 035, o anúncio em passos, e a 036, Meus anúncios em lista, pedidos no meio do caminho).*

## Spec

**Problema.** Hoje, quem clica em "Anunciar" sem conta passa por três telas antes de ver o editor: criar a conta, digitar o código do e-mail e só então escrever o anúncio. Cada uma dessas telas, vinda antes de a pessoa ver qualquer resultado, é um ponto de desistência.

**Pedido.** "Para a gente criar o anúncio, a gente precisa criar a conta primeiro e depois tem acesso ao anúncio, queria inverter isso, pois acho que facilita para não ter desistência da criação do anúncio. Se o usuário entrar e faz o anúncio e na hora de publicar, ele dá de cara com a conta, aí sim, para ficar publicado, ele termina a conta e paga o QR Code, se não for pago, se for dos gratuitos, e aí ele acompanha a postagem." Depois da análise das quatro fases, ele respondeu "Pode começar".

| ID | Requisito |
|---|---|
| RF-330 | "Anunciar" abre o editor sem conta, em `/anunciar`, com seção, cidade, título, texto, preço, formatação, plano e período, e com a prévia no caderno, como no editor de hoje. |
| RF-331 | "Continuar para publicar" guarda o anúncio neste aparelho e leva a criar a conta. Quem já tem conta escolhe "Entrar". |
| RF-332 | Depois do código do e-mail, ou de entrar, a pessoa volta ao anúncio já preenchido, em "Novo anúncio", e publica como hoje: gera o Pix ou usa os dias do banco, inclusive os do presente de boas-vindas. |
| RF-333 | Na criação da conta, a cidade já vem preenchida com a do anúncio, e um aviso diz que o anúncio está guardado. |
| RF-334 | Os links de anunciar das páginas públicas levam a `/anunciar`, com a cidade, a seção e o plano que já levavam: cabeçalho, rodapé, Como funciona, cidade, seção, Edição da semana, página do anúncio e tabela de preços. |

| ID | Regra |
|---|---|
| RN-330 | O anúncio guardado é conferido como um anúncio de verdade antes de ser guardado: texto, cidade, seção, plano e período. Com erro, a pessoa corrige no editor. |
| RN-331 | O anúncio guardado não é um anúncio: não tem código, não aparece no site nem no Painel e não tem cobrança. Continua valendo que, sem conta com o e-mail confirmado, ninguém cria nem paga anúncio (RF-151). |
| RN-332 | O anúncio guardado fica num cookie só deste navegador, por 3 dias, sem nenhum dado pessoal. Ao publicar, o cookie é apagado. |
| RN-333 | Quem já entrou e tem o e-mail confirmado vai de `/anunciar` direto para "Novo anúncio", com o saldo do banco, levando a cidade, a seção e o plano. O administrador vai para o "Novo anúncio" do Painel. |
| RN-334 | Na publicação, o anúncio que veio guardado é conferido de novo, como qualquer anúncio (RN-10). |
| RN-335 | "Novo anúncio" só vem preenchido com o anúncio guardado quando a pessoa chega pelo caminho da publicação (`?rascunho=1`). Quem abre "Novo anúncio" pelo menu começa em branco. |

**Critérios de aceite.**
- Sem conta, "Anunciar" abre o editor. "Continuar para publicar" com um campo errado mostra o erro no editor. Com tudo certo, leva à criação da conta, com a cidade preenchida e o aviso de que o anúncio está guardado.
- Depois do código do e-mail, a pessoa cai em "Novo anúncio" com tudo preenchido: texto, preço, formatação, plano e período. Ao gerar o Pix, o anúncio nasce como hoje, e o anúncio guardado some.
- "Já tenho conta" leva a entrar e, de lá, ao "Novo anúncio" preenchido.
- Quem está logado e clica em "Anunciar" vai ao "Novo anúncio", como hoje.

## Plano

- **Onde fica o anúncio guardado (ADR-33).** Num cookie, e não numa tabela, como a análise previa. As fotos só entram no álbum depois de o anúncio existir, então o guardado tem só texto e escolhas, menos de 1 KB, e nada pessoal. Sem tabela, não há migration nem rotina de limpeza, e não há o que acumular de quem desistiu. A conferência final continua no `CriarAnuncioUseCase`. O custo: vale só neste navegador, e o site não sabe quem parou no meio. Lembrar quem criou a conta e não publicou fica para a 034.
- **Aplicação.** `ConferirRascunhoUseCase` confere o conteúdo e o plano (`validarComCatalogos` e `conferirPlano`) sem gravar nada.
- **Apresentação.**
  - `lib/rascunho.ts`: transforma o anúncio guardado em texto e de volta, conferindo o formato; é puro e testado.
  - `lib/rascunho-cookie.ts`: grava, lê e apaga o cookie `cdb_rascunho`.
  - Página `(site)/anunciar` com o editor de hoje, e a ação `guardarRascunhoAction`.
  - "Novo anúncio" lê o anúncio guardado com `?rascunho=1`, e `criarAnuncioAction` apaga o cookie ao publicar.
  - Criar conta, Entrar e Confirmar e-mail mostram o aviso. O editor ganha o período inicial.
- **Caminho de volta.** Já existe: criar a conta leva ao código com `voltar`, e o código leva ao `voltar`. O `voltar` passa a ser `/minha-conta/anuncios/novo?rascunho=1`.
- **Sem mudança no banco.**

## Tarefas

- [x] T-370 Spec e ADR-33
- [x] T-371 `ConferirRascunhoUseCase` e o formato do anúncio guardado, com testes (RN-330 a RN-332, RN-334) *(8 testes em `tests/unit/anuncio-antes-da-conta.test.ts`)*
- [x] T-372 Página `/anunciar` e `guardarRascunhoAction` (RF-330, RF-331, RN-333) *(o esquema do formulário do anúncio saiu de `minha-conta/actions.ts` para `lib/formulario-do-anuncio.ts`, para servir às duas ações)*
- [x] T-373 Criar conta, Entrar e Confirmar e-mail com o aviso; a cidade da conta vem do anúncio (RF-331, RF-333)
- [x] T-374 "Novo anúncio" preenchido pelo anúncio guardado; cookie apagado ao publicar (RF-332, RN-335)
- [x] T-375 Links de anunciar das páginas públicas levam a `/anunciar` (RF-334) *(cabeçalho, rodapé, Como funciona, cidade, seção, Edição, página do anúncio e tabela de preços; Minha conta continua no "Novo anúncio")*
- [x] T-376 Testes, typecheck, build e o caminho inteiro no navegador, com o banco local: conta nova, código no terminal, Pix e presente *(2026-12-09: testes, typecheck e `next build`. No `next dev` com o MariaDB local:*
  - *Sem conta, o link "Anunciar aqui" de Veículos abriu `/anunciar` com a seção e a cidade. "Continuar" vazio mostrou os erros no editor, sem guardar nada.*
  - *Anúncio preenchido (Simples, 15 dias) levou à criação da conta, com o aviso e a cidade (DF, Brasília) já escolhida. A conta nova foi criada, e o código, lido no terminal, confirmou o e-mail.*
  - *O código levou ao "Novo anúncio" com tudo preenchido. Com o presente (7 + 7 dias), o editor já ofereceu os dias do banco, e o anúncio foi ao ar na hora, sem pagar. Abrir de novo o "Novo anúncio" com `?rascunho=1` veio em branco: o anúncio guardado tinha saído.*
  - *Segundo caminho: um anúncio em Imóveis, depois "Entre" na criação da conta, o aviso na tela de entrar e, ao entrar, o "Novo anúncio" preenchido. Com "Pagar com Pix", o anúncio nasceu aguardando pagamento, com a cobrança, como antes.*
  - *Logado, `/anunciar?uf=DF&cidade=…&plano=FOTOS` levou ao "Novo anúncio" com os mesmos parâmetros. No celular (375 px), sem rolagem para o lado.*
  - *A conta e os anúncios de teste foram apagados do banco local depois.)*
- [x] T-377 Publicar com o OK do Álvaro e conferir no ar *(2026-12-09: "Pode publicar". Enviado às 19h47 (commit `41e8a9d`), no ar às 19h48. Conferido em `classificadosdigitaisbr.com.br`, sem criar conta nem anúncio:*
  - *as páginas públicas (capa, Brasília, Veículos, Edição, Como funciona e página do anúncio) não têm mais link para `/minha-conta/anuncios/novo`;*
  - *o "Anunciar aqui" de Veículos abre `/anunciar` com a seção e a cidade;*
  - *"Continuar" vazio mostra os erros no editor;*
  - *com texto, leva à criação da conta com o aviso e Brasília já escolhida;*
  - *voltar a `/anunciar` traz o texto guardado;*
  - *"Novo anúncio" sem login leva a entrar.)*
