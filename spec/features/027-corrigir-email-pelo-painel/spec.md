# 027 · Corrigir o e-mail de uma conta pelo Painel

*Pedido do Álvaro em 2026-11-30.*

## Spec

**Problema.** O "esqueci a senha" do Álvaro não mandava o código. A conta de anunciante dele estava com o e-mail gravado errado (um endereço que não existe, parecido com o dele), e o endereço certo não estava em conta nenhuma. Como o site responde igual exista ou não a conta (RN-156), nada avisava. Para trocar o e-mail pelo site, a conta precisa entrar e confirmar um código no endereço novo (feature 016); sem a senha e sem o e-mail certo, não havia saída. O Painel não tinha como corrigir.

**Pedido.** "Pode fazer", em resposta a: um botão no Painel para o administrador corrigir o e-mail de uma conta.

| ID | Requisito |
|---|---|
| RF-280 | Em Painel → Usuários, cada conta tem "Corrigir e-mail": o administrador digita o endereço certo e salva. |
| RF-281 | Depois de salvo, o novo endereço passa a valer para entrar, para o "esqueci a senha" e para os avisos do site. |

| ID | Regra |
|---|---|
| RN-280 | Só o administrador corrige o e-mail de outra conta. |
| RN-281 | O endereço novo precisa ser válido e não pode estar em outra conta, nem escrito de outro jeito (RN-155). |
| RN-282 | Corrigir não muda a confirmação: a conta confirmada continua confirmada, e a que não confirmou continua esperando o código. |
| RN-283 | Os códigos em aberto (cadastro, troca de e-mail, nova senha) e o link de continuar ou desistir (feature 024), mandados ao endereço antigo, deixam de valer. |
| RN-284 | A senha, as sessões e os anúncios da conta não mudam. |

**Critérios de aceite.**

- O administrador corrige o e-mail da conta; a lista mostra o novo, e o "esqueci a senha" com ele manda o código.
- Endereço inválido, igual ao atual ou já usado em outra conta é recusado, com a mensagem no campo.
- O código pedido para o endereço antigo não vale mais.

## Plano

- **Caso de uso** `CorrigirEmailPeloAdministradorUseCase` em `application/use-cases/admin/corrigir-email.ts`: confere o endereço (o mesmo `emailValido` e o `existeEmail` com o e-mail canônico do cadastro), grava pelo `UsuarioRepository.atualizar` (que já grava o canônico), encerra os códigos em aberto das três finalidades e limpa o contato da feature 024.
- **Ação** `corrigirEmailDoUsuarioAction` em `painel/actions.ts`, com `autorizar("ADMIN")` (RN-280).
- **Apresentação**: `CorrigirEmail` em `painel/_componentes/corrigir-email.tsx`, no contato de cada conta em Painel → Usuários: o botão abre o campo com o e-mail atual, "Salvar" e "Cancelar".
- **Sem banco novo**: nenhuma coluna ou tabela muda.
- **ADR-28** em `02-plan.md`: por que o administrador corrige sem código.

## Tarefas

- [x] T-320 Caso de uso, com testes (RF-280, RF-281, RN-281 a RN-284) *(`tests/unit/corrigir-email-pelo-painel.test.ts`, 6 testes)*
- [x] T-321 Ação e botão em Painel → Usuários (RF-280, RN-280)
- [x] T-322 Testes, typecheck, build e conferência num banco local *(2026-11-30: 411 testes, typecheck e `next build`. No `next dev` com o MariaDB local e uma sessão de administrador criada direto no banco (sem senha), em Painel → Usuários, na conta de teste "Joana Teste Local": "Corrigir e-mail" abriu o campo com o e-mail atual; o e-mail de outra conta foi recusado com "Já existe uma conta com este e-mail."; um endereço livre foi gravado e apareceu na lista; o "esqueci a senha" com o endereço novo mandou o código (a carta saiu no terminal). Conta de teste devolvida como estava)*
- [x] T-323 Publicar com o OK do Álvaro e conferir no ar *(2026-11-30, por volta das 14h46, commit `9ab2228`. Deploy pronto, sem migration a aplicar. No ar, capa, Brasília e "esqueci a senha" com 200; Painel → Usuários levando ao Entrar (307); a rodada diária sem o segredo com 401. O botão em Painel → Usuários só aparece com o login do Álvaro)*
- [ ] T-324 Com o Álvaro, corrigir o e-mail da conta dele no ar e conferir o "esqueci a senha"
