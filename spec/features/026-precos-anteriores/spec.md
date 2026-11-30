# 026 · Preços anteriores riscados

*Pedido do Álvaro em 2026-11-30, com as decisões dadas no mesmo dia.*

## Spec

**Problema.** O anúncio guarda um preço só. Quem baixa o preço não tem como mostrar que baixou: o valor antigo some.

**Pedido.** "Hoje coloco o valor do produto, só que se eu mudar o valor, não aparece o antigo. Queria que aparecesse quaisquer valor até 3 pra trás. Para mostrar que eu baixei o valor do produto."

**Decisões do Álvaro (perguntas com opções).**

- Aparecem **só os preços antigos maiores que o atual**, até 3, e só os que já estiveram no ar.
- Aparecem **na página do anúncio, na caixa do caderno, nas imagens de divulgação e no cartaz**.
- Vale para **todos os anunciantes**.

| ID | Requisito |
|---|---|
| RF-270 | Quando o preço de um anúncio no ar muda, o preço que sai fica guardado; o anúncio guarda os 3 últimos. |
| RF-271 | A página do anúncio mostra, riscados antes do preço atual, na mesma linha, os preços antigos maiores que ele, até 3, do mais antigo ao mais recente. |
| RF-272 | A caixa do caderno mostra o último preço antigo maior que o atual, riscado, ao lado do preço. |
| RF-273 | As imagens de divulgação (status, quadrada e prévia do link) e o cartaz A4 mostram o último preço antigo maior que o atual, riscado, ao lado do preço (na imagem do status, se não couber ao lado, acima). |
| RF-274 | No editor, o campo do preço avisa que, com o anúncio no ar, baixar o preço deixa o valor antigo riscado. |

| ID | Regra |
|---|---|
| RN-270 | Só se guarda o preço que esteve no ar: a troca conta quando o anúncio está no ar na hora em que o preço muda. Trocar o preço de anúncio fora do ar (aguardando pagamento, expirado, desativado) não guarda nada. |
| RN-271 | Pôr ou tirar o preço (de "sem preço" para um valor, ou o contrário) não é troca: nada é guardado. Salvar o mesmo preço também não. |
| RN-272 | O anúncio guarda no máximo 3 preços anteriores; o quarto empurra o mais antigo para fora. |
| RN-273 | Só aparece riscado o preço antigo maior que o atual. Se o preço subir, os menores deixam de aparecer; se voltar a baixar, aparecem de novo. Um mesmo valor aparece uma vez só. |
| RN-274 | Anúncio sem preço não mostra preço antigo. |
| RN-275 | O anúncio apagado pela rodada diária (feature 018) perde também os preços anteriores. |
| RN-276 | Os dados para o Google continuam só com o preço atual. |

**Critérios de aceite.**

- Anúncio no ar com R$ 300; o dono muda para R$ 250: a página e a caixa mostram ~~R$ 300~~ R$ 250.
- Depois muda para R$ 280: aparece ~~R$ 300~~ R$ 280 (o 250, menor, some).
- Depois para R$ 200: aparecem ~~R$ 300~~ ~~R$ 250~~ ~~R$ 280~~ R$ 200 na página, e ~~R$ 280~~ R$ 200 na caixa.
- O preço trocado com o anúncio fora do ar não vira preço antigo.
- Anúncios que já existem começam sem histórico: a contagem começa na primeira troca depois da publicação.

## Plano

- **Domínio** `src/domain/anuncio/precos-anteriores.ts`: `MAXIMO_DE_PRECOS_ANTERIORES = 3`, `precosDepoisDaTroca` (RN-270 a RN-272) e `precosRiscados` / `ultimoPrecoRiscado` (RN-273, RN-274). Puro.
- **Registro**: `AnuncioRegistro.precosAnteriores` (centavos, do mais antigo ao mais recente). `EditarAnuncioUseCase` calcula a lista nova com o relógio e a situação do anúncio, na mesma gravação do conteúdo.
- **Banco** (migration `20261130000000_precos_anteriores`): coluna `anuncios.precosAnteriores` (texto curto com até 3 valores em centavos, separados por vírgula; nulo = nenhum). Uma coluna e não tabela nova: são no máximo 3 valores, lidos e gravados sempre junto com o anúncio, e nunca procurados por valor; assim o caderno não faz consulta a mais. Ver ADR-27.
- **Rodada dos vencidos**: o apagar zera a coluna junto com o texto e o preço (RN-275).
- **Leitura**: `AnuncioPublicoDTO.precosAnteriores`; o mesmo caminho serve à página, ao caderno, ao cartaz e às imagens.
- **Apresentação**: `CaixaAnuncio` (todos riscados na página, o último na caixa do caderno), cartaz, imagem de divulgação e prévia do link (o último riscado), dica no campo do preço do editor.
- **ADR-27** em `02-plan.md`.

## Tarefas

- [x] T-310 Domínio: troca, limite de 3 e o que aparece riscado, com testes (RN-270 a RN-274) *(`src/domain/anuncio/precos-anteriores.ts`)*
- [x] T-311 Edição guarda o preço anterior, com testes (RF-270, RN-270, RN-271) *(`EditarAnuncioUseCase` passou a receber o relógio; vale para o anunciante e para o Painel)*
- [x] T-312 Banco: coluna, migration, mapeadores e a limpeza da rodada (RN-272, RN-275) *(migration `20261130000000_precos_anteriores`, escrita à mão; no banco local, `prisma migrate diff` do banco para o esquema saiu vazio)*
- [x] T-313 Página do anúncio e caixa do caderno (RF-271, RF-272) *(na `CaixaAnuncio`, com "Antes:" e "Agora:" escondidos, para leitor de tela)*
- [x] T-314 Imagens de divulgação, prévia do link e cartaz (RF-273)
- [x] T-315 Dica no editor (RF-274)
- [x] T-316 Testes, typecheck, build e conferência num banco local *(2026-11-30: 405 testes (13 novos em `tests/unit/precos-anteriores.test.ts`), typecheck e `next build`. No `next dev` com o MariaDB local e uma sessão de administrador criada direto no banco (sem senha), o anúncio de exemplo DEMAAA, no ar com R$ 22.000, foi salvo pelo editor do Painel com R$ 20.000, R$ 21.000 e R$ 18.500: o banco guardou `2200000,2000000,2100000`; a página mostrou os três riscados antes de R$ 18.500,00; a caixa de Veículos, só R$ 21.000,00 riscado; a imagem do status (riscado acima, por não caber ao lado), a quadrada, a prévia do link e o cartaz, R$ 21.000,00 riscado junto do preço. Subindo para R$ 19.000, a página mostrou só R$ 20.000 e R$ 21.000 riscados (o R$ 18.500, menor, sumiu; o R$ 22.000 saiu da lista dos 3). Sem erro no servidor nem no navegador. Anúncio de exemplo devolvido como estava)*
- [x] T-317 Publicar com o OK do Álvaro e conferir no ar *(2026-11-30, por volta das 11h50, commit `d3f915c`. O deploy de produção aplicou a migration `20261130000000_precos_anteriores` ("All migrations have been successfully applied"). No ar, em `classificadosdigitaisbrasil.vercel.app`: capa, Brasília, Veículos, o anúncio ZPC6KM, o cartaz dele, as imagens quadrada e do status e a prévia do link com 200; nenhum preço riscado, como esperado, porque nenhum preço mudou depois da publicação; o Painel pede login e a rodada diária recusa sem o segredo (401). A troca de preço no ar não foi feita aqui: mudaria um anúncio de verdade e pede o login do Álvaro)*
