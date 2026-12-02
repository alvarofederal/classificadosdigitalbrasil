# 029 · Domínio próprio

*Pedido do Álvaro em 2026-12-01.*

## Spec

**Problema.** O site está em `classificadosdigitaisbrasil.vercel.app`: endereço comprido, com a marca da Vercel, difícil de falar num vídeo ou num áudio. Em 30/11 o Álvaro disse que ia comprar um `.com.br`. Os nomes óbvios já tinham dono (`classificadosbrasil`, `classificadosdigitais`), e `classificadosdigitaisbrasil` passa do limite do Registro.br, que é de 26 letras.

**Pedido.** Ele registrou `classificadosdigitaisbr.com.br` em 2026-12-01 e disse: "Pode fazer todas as alterações para esse domínio, propagandas, redirecionamentos, tudo!!!".

| ID | Requisito |
|---|---|
| RF-300 | O site abre em `classificadosdigitaisbr.com.br`, com cadeado (HTTPS). |

| ID | Regra |
|---|---|
| RN-300 | Links, QR Codes, canonical, mapa do site, texto pronto, imagens de divulgação, cartaz, Edição da semana, e-mails e aviso do gateway usam `classificadosdigitaisbr.com.br` (RNF-07). |
| RN-301 | `www.classificadosdigitaisbr.com.br` e `classificadosdigitaisbrasil.vercel.app` levam ao domínio do site, com o mesmo caminho e a mesma busca, por redirecionamento permanente (308). Os QR Codes, cartazes e links já espalhados continuam funcionando. |
| RN-302 | `/api` não é redirecionado. O aviso do gateway vai para o endereço cadastrado no painel do Mercado Pago, que pode ser o `.vercel.app`; ele é um POST, e o gateway não segue redirecionamento. |
| RN-303 | `classificadosdigitalbrasil.vercel.app`, o endereço anterior a esse, continua fora do projeto, como o Álvaro decidiu em 30/11. |

**Critérios de aceite.**

- `https://classificadosdigitaisbr.com.br/df/brasilia` abre com cadeado.
- `https://classificadosdigitaisbrasil.vercel.app/df/brasilia/edicao?secao=veiculos` leva a `https://classificadosdigitaisbr.com.br/df/brasilia/edicao?secao=veiculos`. O `www` faz o mesmo.
- O canonical, o `robots.txt`, o mapa do site, o texto pronto e o QR Code das imagens saem com `classificadosdigitaisbr.com.br`.
- Um POST em `classificadosdigitaisbrasil.vercel.app/api/...` não é redirecionado.

## Plano

- **Vercel.** O domínio e o `www` entram no projeto (`vercel domains add`). A Vercel pede, para os dois, uma entrada tipo A apontando para `76.76.21.21` ou os servidores DNS dela.
- **DNS no Registro.br, feito pelo Álvaro.** A Vercel aceita dois caminhos: duas entradas tipo A para `76.76.21.21` nos servidores do Registro.br, ou trocar os servidores DNS pelos dela (`ns1.vercel-dns.com` e `ns2.vercel-dns.com`). O Álvaro escolheu o segundo, e a Vercel passa a responder sozinha pelo domínio e pelo `www`. Na troca, o Registro.br tira o DNSSEC, que os servidores da Vercel não usam, e entrega o domínio aos servidores novos depois de cerca de 2 horas.
- **Código (ADR-31).** `infrastructure/endereco-do-site.ts` passa a ter três listas: o domínio do site, os endereços que levam a ele (o `www` e o `.vercel.app`) e os antigos. Se a Vercel informar qualquer um deles, vale o do site. Os redirecionamentos moram no `next.config.ts`, pela condição de host, como na primeira versão do ADR-30: ficam no repositório e têm teste.
- **Ordem.** Publicar só depois que o domínio abrir com cadeado. Com o domínio no projeto, a Vercel pode passar a informar o `.com.br` como endereço de produção no deploy seguinte, e o código já usa o `.com.br`. Antes de o DNS funcionar, os links levariam a um endereço que não abre.
- **Sem mudança no banco.**
- **Fica com o Álvaro, depois de publicado:**
  - Search Console: propriedade nova para o `.com.br`, verificada pelo mesmo arquivo `googledbc5da7adb4bf446.html`, que vale para qualquer site da mesma conta Google, e o mapa do site enviado de novo. A propriedade antiga é do `classificadosdigitalbrasil.vercel.app`, que já não existe, então a ferramenta de mudança de endereço não se aplica.
  - Link da bio no Instagram.
  - Mercado Pago: trocar a URL do webhook de produção para `https://classificadosdigitaisbr.com.br/api/pagamentos/mercadopago`, a mesma que aparece em Painel → Configurações, sem gerar assinatura nova. A `08-lancamento.md` (item 2.3) registra o webhook com `classificadosdigitalbrasil.vercel.app`, que já não existe. Se ainda estiver assim, o Pix só se confirma quando a pessoa está na tela de pagamento, que confere direto no gateway.
  - Opcional: e-mails com remetente do domínio próprio. Pede o domínio autenticado no Resend (entradas no DNS) e a variável `EMAIL_FROM` na Vercel. O Claude não mexe nas variáveis da Vercel.

## Tarefas

- [x] T-339 Pôr `classificadosdigitaisbr.com.br` e `www.classificadosdigitaisbr.com.br` no projeto da Vercel *(2026-12-01, por volta das 21h15, `vercel domains add`, com o OK do Álvaro no pedido. A Vercel pede uma entrada A para `76.76.21.21` em cada um. Nessa hora o Registro.br mostrava o domínio "aguardando ativação", registrado às 21h13.)*
- [x] T-340 (Álvaro) DNS no Registro.br *(2026-12-01, por volta das 21h25. Ele trocou os servidores DNS pelos da Vercel, `ns1.vercel-dns.com` e `ns2.vercel-dns.com`, em vez de criar as entradas A. O Registro.br mostrou o domínio ativo, tirou o DNSSEC e avisou que a troca sai em cerca de 2 horas. Os servidores da Vercel já respondiam pelo domínio e pelo `www`.)*
- [x] T-341 Código: domínio do site, redirecionamentos do `www` e do `.vercel.app`, `/api` fora (RNF-07, RN-300 a RN-303, ADR-31); testes em `tests/unit/endereco-do-site.test.ts`
- [x] T-342 Testes, typecheck, build e redirecionamento conferido no `next start` *(2026-12-01: 431 testes, typecheck e `next build`. No `next start`, com o host trocado no cabeçalho: o `.vercel.app` e o `www` dão 308 para o `.com.br` com o mesmo caminho e a mesma busca (`/`, `/df/brasilia/edicao?secao=veiculos`, `/anuncio/ZPC6KM`, `/apiario`). No `.vercel.app`, o POST em `/api/pagamentos/mercadopago` respondeu 200 e o de `/api/visitas` 204, sem redirecionar. O `classificadosdigitalbrasil.vercel.app` não redireciona. O arquivo do Search Console abre no `.com.br`.)*
- [x] T-343 Publicar quando o domínio abrir com cadeado e conferir no ar: canonical, `robots.txt`, mapa do site, texto pronto, QR Code, o `.vercel.app` e o `www` levando ao `.com.br`, e `/api` sem redirecionamento *(2026-12-01. O Registro.br entregou o domínio à Vercel por volta das 23h25. O site abriu em http, mas sem cadeado. Às 23h31 o Claude pediu o certificado (`vercel certs issue` do domínio e do `www`), e o https passou a responder na hora. Publicado às 23h32 (commit `886dd53`, junto com a feature 030 e o backlog 8.11), no ar às 23h34. Conferido no ar:*
  - *o canonical da cidade e do anúncio, o `robots.txt` e as 40 linhas do mapa do site saem com `classificadosdigitaisbr.com.br`, sem nenhum `vercel.app`;*
  - *a Edição da semana e a 1ª postagem da marca mostram o endereço novo;*
  - *dão 308 para o `.com.br`, com o mesmo caminho e a mesma busca: o `.vercel.app` (`/`, `/df/brasilia/edicao?secao=veiculos`, `/a/ZPC6KM`), o `www` e o http;*
  - *no `.vercel.app`, o POST em `/api/visitas` respondeu 204 e o de `/api/pagamentos/mercadopago` 200, sem redirecionar;*
  - *`classificadosdigitalbrasil.vercel.app` segue com 404, e o arquivo do Search Console abre no `.com.br`.)*
- [x] T-344 Trocar o endereço nas notas do cofre: roteiros de vídeo e nota do sistema *(2026-12-01: o link da bio nos roteiros e o endereço do site na nota do sistema.)*
- [ ] T-345 (Álvaro) Search Console com a propriedade nova e o mapa do site; link da bio no Instagram; URL do webhook no Mercado Pago
