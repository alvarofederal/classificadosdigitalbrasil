# 03 · Modelo de dados

MySQL com `relationMode = "prisma"` (sem chaves estrangeiras físicas; todo campo de relação tem índice). Fonte da verdade: `prisma/schema.prisma`. Migração inicial: `prisma/migrations/20261108000000_inicial`.

| Tabela | Para quê | Campos principais |
|---|---|---|
| `usuarios` | Anunciantes e administradores | nome, cpf (único), email (único), celular, uf, cidadeCodigo (IBGE), senhaHash, perfil, ativo, deveTrocarSenha, aceitouTermosEm |
| `sessoes` | Login | tokenHash (SHA-256, único), expiraEm |
| `convites` | Convites de cortesia (feature 015, ADR-22) | convidanteId, canal (EMAIL, WHATSAPP), emailDestino, codigoHash (SHA-256, único), criadoEm, expiraEm, aceitoPorId (único), aceitoEm, premiadoEm, canceladoEm |
| `movimentos_do_banco` | Extrato do banco de dias (feature 017, ADR-21) | usuarioId, planoCodigo (SIMPLES ou FOTOS), dias (positivo entra, negativo sai), motivo (BOAS_VINDAS, USO, DEVOLUCAO, CONVITE, COMPRA, CORTESIA), anuncioId, pagamentoId, criadoEm |
| `codigos_por_email` | Código de 6 números (feature 016, ADR-20) | usuarioId, finalidade (CADASTRO, TROCA_DE_EMAIL, NOVA_SENHA), email (destino), codigoHash (SHA-256), tentativas, expiraEm, encerradoEm, criadoEm |
| `tentativas_login` | Freio contra força bruta | email, ip, sucesso, criadoEm |
| `categorias` | Seções do caderno | nome, slug (único), ordem, ativa |
| `anuncios` | O quadrado | codigo (6, único), categoriaId, uf, cidadeCodigo, titulo (40), texto, preco, moldura, estiloTitulo, alinhamento, estrelas, situacao, publicadoEm, expiraEm |
| `fotos_anuncio` | Álbum (até 6) | url, publicId (Cloudinary), ordem |
| `mensagens` | Contato do visitante | nome, contato, texto, lida |
| `pagamentos` | Cobrança do espaço | codigo (10, único, vai no Pix), planoCodigo, valor, dias, situacao (PENDENTE, CONFIRMADO, CANCELADO), gateway (MERCADO_PAGO, CORTESIA, BANCO ou nulo = Pix estático), gatewayId, copiaECola, vencimentoEm, confirmadoEm, confirmadoPorId (nulo quando confirmado pelo gateway) |
| `planos` | Planos (feature 003) | codigo (SIMPLES, FOTOS, DESTAQUE, VITRINE), nome, descricao, maxFotos, ativo |
| `precos` | Preço por plano e período (feature 009) | planoCodigo + dias (7, 10, 15, 20, 30) como chave, valor |
| `chamados` | Contato com o admin (feature 004) | protocolo (8, único), nome, email, telefone, assunto, mensagem, anuncioCodigo, situacao (ABERTO, RESOLVIDO), notaInterna, resolvidoEm |
| `visitas_anuncio` | Visitas do anúncio (feature 013, ADR-18) | anuncioId + dia (DATE, Brasília) + chave (HMAC, sem IP) como chave primária, vezes (até 20), cidade, uf, pais |
| `configuracoes` | Linha única `geral` | pixChave, pixNome, pixCidade (Pix estático de reserva) |

`anuncios` ganhou na migração `20261130000000_precos_anteriores` (feature 026, ADR-27): `precosAnteriores` (até 3 preços que já estiveram no ar, em centavos, separados por vírgula, do mais antigo ao mais recente; nulo = nenhum). A rodada dos vencidos zera a coluna ao apagar o anúncio (RN-275).

`anuncios` ganhou na migração `20261127000000_anuncio_sem_prazo` (feature 025, ADR-26): `semPrazo` (falso por padrão), marca do anúncio do administrador sem prazo, gravada a partir de `expiraEm` (1º/1/9000) e usada só na ordem do caderno (RN-263).

`usuarios` ganhou na migração `20261120000000_continuar_ou_desistir` (feature 024, ADR-25): `contatoEnviadoEm` (quando saiu o e-mail de continuar ou desistir; nulo = não saiu) e `contatoHash` (SHA-256 do código do link, único; RN-241), com o índice `(emailConfirmadoEm, contatoEnviadoEm)` para o lembrete e a rodada dos sem resposta.

`anuncios` ganhou na migração `20261117000000_vencidos_e_mensagens` (feature 018, ADR-24): o valor `APAGADO` em `situacao`, `apagadoEm` e `avisoDeApagarPara` (o fim de prazo que já teve o e-mail de 7 dias, RN-187).

`anuncios` ganhou na migração `20261116120000_resultado_do_anuncio` (feature 021): `resultado` (PELO_CLASSIFICADOS, POR_OUTRO_LUGAR, AINDA_NAO; nulo = sem resposta) e `resultadoEm`.

`usuarios` ganhou na migração `20261115220000_codigo_por_email` (feature 016): `emailConfirmadoEm` (nulo = aguardando o código; as contas antigas vieram preenchidas com `criadoEm`) e `emailCanonico` (RN-155, com índice, sem `UNIQUE`).

Na migração `20261116000000_banco_de_dias` (feature 017): `usuarios` ganhou `bancoDiasSimples` e `bancoDiasFotos` (saldo), `presenteEm` (RN-174) e `ipDoCadastro` (RN-176, com índice junto de `criadoEm`); `configuracoes` ganhou `presenteLigado`; `pagamentos.gateway` passou a aceitar `BANCO`; os preços de 10 e 20 dias saíram e os de 15 e 30 ficaram proporcionais (RN-180).

`anuncios` ganhou na migração `20261109000000_planos_chamados_gateway`: `planoCodigo`, `prioridade` (0 a 3, RN-50) e `visualizacoes` (RF-75). `configuracoes` perdeu `valorAnuncio` e `diasDePublicacao` (viraram a tabela `planos`).

## Índices que importam

- `anuncios (cidadeCodigo, categoriaId, situacao, expiraEm)`: a lista pública e a contagem por seção (RNF-01). A ordem da lista (plano, pagos antes dos sem prazo, fim) é feita sobre as poucas linhas de uma seção, sem índice próprio.
- `anuncios (uf, cidadeCodigo)` e `anuncios (criadoEm)`: filtros do painel.
- `pagamentos (anuncioId, situacao)`: cobrança pendente do anúncio.
- `anuncios (planoCodigo, situacao, expiraEm)`: vitrine da capa.
- `pagamentos (gatewayId)`: aviso do gateway.
- `usuarios (emailCanonico)`: "um e-mail por conta" com o e-mail escrito de outro jeito (RN-155).
- `usuarios (emailConfirmadoEm, contatoEnviadoEm)`: o número do lembrete e os sem resposta da rodada diária (feature 024).
- `codigos_por_email (usuarioId, finalidade, criadoEm)`: o código em aberto e os limites por hora (RN-152).
- `visitas_anuncio (anuncioId, dia, chave)`: a chave primária serve à soma do dia, à série por dia e às pessoas por anúncio.

## Situação do anúncio

`AGUARDANDO_PAGAMENTO` → (Pix confirmado) → `PUBLICADO` → (data passa) expirado, sem mudar a coluna → (Pix confirmado) volta ao ar. `REMOVIDO` a qualquer momento; só o admin restaura.

Feature 025: o anúncio do administrador vai de `AGUARDANDO_PAGAMENTO` a `PUBLICADO` na hora, pela cortesia sem prazo, com `expiraEm` em 1º/1/9000; não expira, e sai do caderno só desativado ou removido.

Feature 018: expirado há 180 dias (ou aguardando pagamento criado há 180 dias) → `APAGADO`, pela rodada diária. Não volta. As mensagens do expirado são apagadas aos 90 dias, sem mudar a situação.
