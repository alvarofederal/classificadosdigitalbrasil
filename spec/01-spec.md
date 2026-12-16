# 01 · Especificação funcional (versão 0.1)

Classificados por cidade no formato do caderno de jornal. O anunciante paga R$ 1,00 por 7 dias de anúncio.

## Perfis

| Perfil | O que faz |
|---|---|
| Visitante | Procura por UF, cidade e seção; manda mensagem; vê o álbum. Não precisa de conta. |
| Anunciante | Cria conta com dados pessoais, publica N anúncios, paga cada um por Pix, lê as mensagens. |
| Administrador | Confirma pagamentos, modera anúncios, cadastra categorias, configura Pix e preço. |

## Requisitos funcionais

### Site público

| ID | Requisito |
|---|---|
| RF-04 | A capa mostra o título "Classificados" e, logo abaixo, os filtros UF → Cidade → Seção → Pesquisar. |
| RF-05 | Cada cidade e cada seção têm endereço próprio: `/df/brasilia` e `/df/brasilia/veiculos`. A página da cidade é a página inteira do caderno: todas as seções em colunas, até 8 anúncios cada, com "ver todos". |
| RF-06 | A página da seção mostra os anúncios no ar daquela cidade, em colunas de jornal, 40 por página, quem pagou por último primeiro. |
| RF-07 | Cada anúncio tem página própria (`/anuncio/<código>`) para compartilhar. |
| RF-17 | No rodapé do quadrado, o ícone de conversa abre uma caixa (modal) para o visitante deixar nome, contato e mensagem. |
| RF-18 | Quando há fotos, o ícone de álbum (fotos sobrepostas, com a quantidade) abre a galeria. |

### Anunciante

| ID | Requisito |
|---|---|
| RF-01 | Cadastro com nome, CPF, e-mail, celular, UF, cidade, senha e aceite dos termos. Entra logado. |
| RF-02 | Login por e-mail e senha; sessão de 30 dias renovada com o uso. |
| RF-10 | Cadastro de anúncio numa tela com a cara do anúncio: o quadrado ao lado muda enquanto se escreve. |
| RF-11 | Lista dos próprios anúncios com situação, prazo, mensagens novas e pendência de Pix. |
| RF-12 | Formatação dinâmica, sempre na mesma cor: moldura (sem, simples, dupla, tracejada), título (negrito, tarja preta, sublinhado), alinhamento (esquerda, centro) e estrelas. |
| RF-13 | Remover o anúncio do caderno. |
| RF-14 | Ao salvar, o sistema gera o Pix (QR Code e copia e cola) com o valor e um identificador. |
| RF-15 | Renovar: gera nova cobrança; confirmada, soma os dias. |
| RF-16 | Álbum com até 6 fotos (envio direto ao Cloudinary, reordenar, remover). |
| RF-20 | Editar os dados pessoais (o CPF não muda). |
| RF-21 | Trocar a senha. |
| RF-23 | Ler as mensagens recebidas em cada anúncio. |

### Administrador

| ID | Requisito |
|---|---|
| RF-30 | Cadastro de categorias: criar, renomear, ordenar, ativar/desativar, excluir quando vazia. |
| RF-31 | Lista de usuários paginada, informando quem pagou, quanto, quantas vezes e quem tem Pix pendente. |
| RF-33 | Lista de anúncios com filtros de data inicial e final, estado, cidade, seção e situação, paginada. |
| RF-34 | Confirmar o Pix de um anúncio, remover e restaurar anúncios. |
| RF-35 | Configurar chave Pix, nome e cidade do recebedor, valor e dias do anúncio. |

### Avisos por e-mail (feature 010)

| ID | Requisito |
|---|---|
| RF-100 | Quando alguém manda mensagem a um anúncio no ar, o dono recebe um e-mail no endereço da conta, com o anúncio, quem escreveu, o texto, o contato e o link para Minha conta. |
| RF-101 | Contato em e-mail vira o endereço de resposta do aviso; contato em telefone ganha o link do WhatsApp. |
| RF-102 | Quem escreve não espera o envio do e-mail: o aviso sai depois da resposta. |
| RF-103 | Painel → Configurações mostra a situação do aviso por e-mail e envia um e-mail de teste ao administrador. |
| RF-104 | Sem servidor de e-mail configurado, a mensagem fica só em Minha conta, como antes. |
| RF-105 | Minha conta diz em que endereço o dono é avisado. |
| RF-106 | Com a chave do Resend cadastrada (`RESEND_API_KEY`), o envio sai pelo Resend sem mais nenhuma variável obrigatória. |
| RF-110 | Todo anúncio no ar entra no `sitemap.xml` com o endereço público e a data de publicação; ao sair do ar, sai do sitemap. |
| RF-111 | A página do anúncio traz dados estruturados (JSON-LD) com a trilha Início › cidade › seção › anúncio. |
| RF-112 | Anúncio com preço traz também o produto e a oferta: título, texto, seção, fotos, preço em reais, validade e cidade. |
| RF-120 | Uma vez por dia, o dono de cada anúncio no ar que sai do caderno nas próximas 36 horas recebe um e-mail com o dia e a hora em que sai, as visitas até agora, o botão para renovar e o link do anúncio. |
| RF-121 | A tarefa do aviso de vencimento roda sozinha pelo agendador da Vercel, às 9h de Brasília, e responde com o resumo da rodada. |
| RF-122 | Sem servidor de e-mail, o aviso de vencimento não envia nem marca nada. |

### Visitas do anúncio (feature 013)

| ID | Requisito |
|---|---|
| RF-130 | A página do anúncio avisa a visita pelo navegador, depois de aberta. Contam visitas (aberturas da página) e pessoas (a mesma conexão com o mesmo aparelho é uma pessoa). |
| RF-131 | Na lista de Minha conta, cada anúncio mostra o total de visitas e as de hoje; as pessoas e o gráfico ficam na tela do anúncio (mudou na feature 036). |
| RF-132 | Na tela do anúncio em Minha conta: visitas, pessoas, hoje, últimos 7 dias, o gráfico de 30 dias com a tabela por dia e as cidades de onde vêm as pessoas (até 10, e "outras cidades"). |
| RF-133 | O Painel mostra a mesma seção na tela do anúncio. |

### Ativar e desativar o anúncio (feature 014)

| ID | Requisito |
|---|---|
| RF-140 | Na tela do anúncio, o anúncio no ar tem o botão Desativar anúncio, e o desativado tem o botão Ativar anúncio, que o põe de volta no caderno. Na lista de Minha conta, só o de ativar (mudou na feature 036). |
| RF-141 | A situação Desativado aparece no selo, em Minha conta e no Painel; o Painel filtra por ela e tem os mesmos botões na tela do anúncio. |

### Código por e-mail (feature 016)

| ID | Requisito |
|---|---|
| RF-150 | Ao criar a conta, o site manda ao e-mail um código de 6 números; a conta só é liberada depois que a pessoa digita o código. |
| RF-151 | Sem o e-mail confirmado, quem entra cai na tela do código: não vê Minha conta, não cria nem paga anúncio. |
| RF-152 | Na tela do código, a pessoa pede outro código e corrige o e-mail digitado errado. |
| RF-153 | "Esqueci a senha": código no e-mail e senha nova; a conta entra logada e as outras sessões caem. |
| RF-154 | Em Meus dados, o e-mail novo só vale depois do código mandado para ele; a troca pode ser cancelada. |
| RF-155 | O e-mail antigo recebe um aviso quando a troca acontece. |
| RF-156 | O Painel marca, na lista de usuários, quem não confirmou o e-mail. |

### Banco de dias (feature 017)

| ID | Requisito |
|---|---|
| RF-170 | Minha conta mostra no alto o saldo do banco: dias sem foto e dias com foto. |
| RF-171 | A página Banco de dias lista o saldo e cada entrada e saída, com data, tipo, quantidade, motivo e anúncio. |
| RF-172 | Ao criar o anúncio, quem tem saldo escolhe entre Pix e dias do banco, e quantos dias usar. |
| RF-173 | No anúncio vencido, no ar ou desativado, a mesma escolha vale para renovar ou prolongar. |
| RF-174 | Painel → Configurações liga e desliga o presente de boas-vindas. |
| RF-175 | Painel → Usuários mostra o saldo do banco de cada conta. |

### Vencidos e mensagens (feature 018)

| ID | Requisito |
|---|---|
| RF-180 | Minha conta mostra os vencidos à parte, em *Expirados*, com o dia em que venceu, até quando fica guardado e até quando as mensagens podem ser lidas. |
| RF-181 | A tela do anúncio vencido diz até quando ele fica guardado e até quando as mensagens ficam; a do anúncio que nunca foi ao ar diz em que dia ele é apagado se não for publicado. |
| RF-182 | Uma vez por dia, pelo agendador, o site apaga as mensagens dos vencidos há mais de 90 dias, os anúncios vencidos há mais de 180 dias e os nunca publicados criados há mais de 180 dias. |
| RF-183 | Sete dias antes de apagar um vencido, o dono recebe um e-mail com o dia em que ele será apagado e o botão para renovar. |
| RF-184 | O Painel mostra a situação Apagado, filtra por ela e mostra o que ficou do anúncio apagado; sem filtro, a lista não mostra os apagados. |
| RF-185 | O e-mail do vencimento, os termos e as perguntas frequentes dizem que o vencido fica guardado por 180 dias e as mensagens por 90. |

### Kit de divulgação (feature 020)

| ID | Requisito |
|---|---|
| RF-200 | O anúncio no ar tem, em Minha conta, a seção Divulgar: imagem para o status, imagem quadrada, texto pronto, link curto, envio pelo WhatsApp e cartaz. |
| RF-201 | Imagem para o status (1080 × 1920) com a cara do caderno, a palavra do cartaz, a primeira foto, título, texto, preço, cidade, seção e o link curto. |
| RF-202 | Imagem quadrada (1080 × 1080) para grupos e redes, com o mesmo conteúdo. |
| RF-203 | No celular que permite, "Compartilhar com a imagem" abre o compartilhar do aparelho com a imagem e o texto; nos outros, baixar e copiar. |
| RF-204 | Texto pronto com título, preço, cidade, começo do texto e link curto, copiado com um toque. |
| RF-205 | O aviso de recém-publicado e a lista de Minha conta levam à seção Divulgar. |

### Convites de cortesia (feature 015)

| ID | Requisito |
|---|---|
| RF-250 | Toda conta de anunciante tem 5 convites; Minha conta mostra quantos restam e os enviados, com a situação. |
| RF-251 | Convidar por e-mail: a carta leva o link do convite. |
| RF-252 | Convidar pelo WhatsApp: o site cria o convite e abre o WhatsApp do dono com o texto e o link, uma ideia por linha e o link sozinho na última. |
| RF-253 | O link abre a página com quem convidou, o presente de boas-vindas e o botão para criar a conta. |
| RF-254 | A conta criada pelo convite fica ligada a ele; na primeira publicação dela, quem convidou ganha 7 dias com foto. |
| RF-255 | O convite ainda não aceito pode ser cancelado e volta. |
| RF-256 | Painel → Configurações liga e desliga os convites; o resumo conta enviados, aceitos e premiados. |

### QR Code do anúncio (feature 022)

| ID | Requisito |
|---|---|
| RF-220 | Um componente do sistema gera o QR Code do anúncio, usado no cartaz, na página do anúncio, nas imagens de divulgação e no arquivo do QR. |
| RF-221 | A página pública do anúncio mostra o QR Code com "Aponte a câmera do celular para abrir este anúncio". |
| RF-222 | As imagens para o status e quadrada trazem o QR Code junto do link curto. |
| RF-223 | A seção Divulgar oferece o QR Code sozinho para baixar. |

### Fechou negócio? (feature 021)

| ID | Requisito |
|---|---|
| RF-210 | A tela do anúncio em Minha conta pergunta "Fechou negócio?": sim, pelo Classificados; sim, por outro lugar; ainda não. |
| RF-211 | O e-mail do vencimento traz "Já fechou negócio? Conte pra gente", com o link para a pergunta. |
| RF-212 | Quem responde "sim" com o anúncio no ar recebe a oferta de tirá-lo do caderno. |
| RF-213 | O Painel conta as respostas e mostra a de cada anúncio. |

### Cartaz com VENDE-SE (feature 019)

| ID | Requisito |
|---|---|
| RF-190 | O alto do cartaz A4 traz uma palavra grande: VENDE-SE, ALUGA-SE ou CLASSIFICADOS; com as duas primeiras, o jornal, a cidade e a seção vão numa linha menor logo abaixo. |
| RF-191 | Acima do cartaz, fora da impressão, quem vai imprimir escolhe a palavra. |

### Cabeçalho de ponta a ponta (feature 023)

| ID | Requisito |
|---|---|
| RF-230 | Abaixo da manchete CLASSIFICADOS vem DIGITAIS DO BRASIL numa linha da mesma largura, do C ao S, em qualquer largura de tela, na capa e no cabeçalho menor. |
| RF-231 | A linha fina abaixo do nome mostra o lugar da página: cidade e UF (BRASÍLIA · DF) na cidade, na seção e no anúncio; TODO O BRASIL nas outras. O preço continua à direita. |
| RF-232 | A manchete grande (capa, cidade, seção e anúncio) tem 75% do tamanho anterior em todas as telas: até 162 px no computador. O cabeçalho menor não muda. |
| RF-233 | Só na capa, o nome do jornal tem mais espaço em cima e entre CLASSIFICADOS e DIGITAIS DO BRASIL. |
| RF-234 | Só na capa, a linha da cidade fica mais abaixo do nome e com mais folga entre os dois fios. |
| RF-235 | Só na capa, a linha da cidade tem 15% mais espaço acima e 20% mais abaixo do que no ajuste anterior. |

### Cadastro sem confirmação: continuar ou desistir (feature 024)

| ID | Requisito |
|---|---|
| RF-240 | No Painel, cada conta de anunciante sem e-mail confirmado tem o botão "Mandar e-mail: continuar ou desistir", com os dois caminhos e o prazo. |
| RF-241 | "Continuar", com o clique no botão da página, confirma o e-mail, dá o presente de boas-vindas e leva a pessoa a entrar. |
| RF-242 | "Desistir", com o clique no botão da página, apaga a conta na hora. |
| RF-243 | Sem resposta em 7 dias depois do e-mail, a rodada diária apaga a conta. |
| RF-244 | O Resumo do Painel abre com o quadro dos cadastros esperando contato (com o botão) e dos que aguardam resposta (com a data em que serão apagados). |
| RF-245 | Enquanto houver cadastro esperando contato, o número aparece ao lado de "Usuários" no menu do Painel e de "Painel" no alto do site, para o administrador. |
| RF-246 | Painel → Usuários mostra, na conta sem confirmação, se o e-mail foi mandado e quando ela será apagada, e permite mandar de novo. |

### Anúncios do administrador (feature 025)

| ID | Requisito |
|---|---|
| RF-260 | O menu do Painel tem "Novo anúncio": o administrador escreve o anúncio no editor do anunciante, escolhe qualquer plano (até Vitrine) e salva; o anúncio entra no caderno na hora, sem Pix e sem prazo, na conta dele. |
| RF-261 | Depois de salvar, abre a tela do anúncio no Painel, com o aviso de que ele está no caderno, para subir fotos, editar, desativar, ativar ou remover. |
| RF-262 | O anúncio sem prazo mostra "sem prazo" no lugar da data, na página pública, na lista e na tela do anúncio no Painel. |
| RF-263 | Painel → Anúncios tem o filtro "Só os meus", com os anúncios da conta do administrador. |
| RF-264 | Em "Publicar como cortesia", o anúncio do próprio administrador tem a opção "Sem prazo"; o sem prazo pode voltar a ter dias pela mesma cortesia. |
| RF-265 | O aviso de mensagem nova num anúncio do administrador leva à tela do anúncio no Painel ("Ver a mensagem no Painel"). |

### Preços anteriores riscados (feature 026)

| ID | Requisito |
|---|---|
| RF-270 | Quando o preço de um anúncio no ar muda, o preço que sai fica guardado; o anúncio guarda os 3 últimos. |
| RF-271 | A página do anúncio mostra, riscados antes do preço atual, os preços antigos maiores que ele, até 3, do mais antigo ao mais recente. |
| RF-272 | A caixa do caderno mostra o último preço antigo maior que o atual, riscado, ao lado do preço. |
| RF-273 | As imagens de divulgação, a prévia do link e o cartaz A4 mostram o último preço antigo maior que o atual, riscado, junto do preço. |
| RF-274 | O campo do preço no editor avisa que, com o anúncio no ar, baixar o preço deixa o valor antigo riscado. |

### Corrigir o e-mail pelo Painel (feature 027)

| ID | Requisito |
|---|---|
| RF-280 | Em Painel → Usuários, cada conta tem "Corrigir e-mail": o administrador digita o endereço certo e salva. |
| RF-281 | O endereço corrigido passa a valer para entrar, para o "esqueci a senha" e para os avisos do site. |

### Edição da semana (feature 028)

| ID | Requisito |
|---|---|
| RF-290 | Cada cidade tem a página "Edição da semana", aberta a qualquer pessoa, com link na página da cidade e na de cada seção. |
| RF-291 | A edição sai em imagem para grupos (1080 × 1350), imagem para o status (1080 × 1920) e página A4 para imprimir; as imagens com baixar e compartilhar com a imagem. |
| RF-292 | A edição sai da cidade inteira ou de uma seção só, escolhida na página. |
| RF-293 | A página traz o texto pronto da edição, para copiar ou mandar pelo WhatsApp. |

### Domínio próprio (feature 029)

| ID | Requisito |
|---|---|
| RF-300 | O site abre em `classificadosdigitaisbr.com.br`, com cadeado (HTTPS). |

### Peças da marca (feature 030)

| ID | Requisito |
|---|---|
| RF-310 | Painel → Divulgação, só para o administrador, reúne as peças da marca para baixar e os textos prontos para as redes. |
| RF-311 | Logos: o nome (CLASSIFICADOS em cima, DIGITAIS DO BRASIL embaixo, de ponta a ponta) na horizontal, quadrado e redondo, e a sigla CDB quadrada e redonda, cada um também em negativo. |
| RF-312 | Instagram: foto do perfil, três postagens do feed (apresentação, como anunciar, para quem procura), story e quatro capas de destaque. |
| RF-313 | YouTube: banner e foto do perfil. LinkedIn: capa da página, capa do perfil e postagem. Facebook: capa e postagem. |
| RF-314 | Capas dos cinco vídeos dos roteiros: em pé (1080 × 1920) e deitadas (1280 × 720). |
| RF-315 | Textos prontos para copiar: bio do Instagram, link da bio, legenda da primeira postagem, descrição do canal do YouTube e apresentação no LinkedIn e no Facebook. |
| RF-316 | Cada peça da marca também sai em SVG, vetorizada (botão "Vetor"). |

### Meus anúncios em lista (feature 036)

| ID | Requisito |
|---|---|
| RF-370 | Os anúncios aparecem em lista, um por linha: foto, situação e prazo, título, preço, seção e cidade, visitas e mensagens. Tocar na linha abre o anúncio. |
| RF-371 | Cada anúncio tem um botão só, o do próximo passo: pagar o Pix, pôr no caderno, renovar, divulgar ou ativar. Desativar e remover ficam na tela do anúncio. |
| RF-372 | O banco de dias e os convites viram uma linha no alto, com o saldo e quantos convites restam, que leva às páginas deles. As explicações ficam nessas páginas. |
| RF-373 | Os vencidos ficam em *Expirados*, no fim, numa parte que abre e fecha, com a quantidade à vista. |
| RF-374 | Quem ainda não tem anúncio vê só o convite a criar o primeiro, com os dias do banco, quando dão para publicar. |

### Anúncio em passos e telas limpas (feature 035)

| ID | Requisito |
|---|---|
| RF-360 | Criar anúncio é em passos, um assunto por tela, com o campo grande: seção, cidade, título, texto, preço, formatação, fotos e publicar (plano e pagamento). A tela mostra em que passo a pessoa está. Vale para "Anunciar" sem conta, "Novo anúncio" e "Novo anúncio" do Painel. |
| RF-361 | "Continuar" e "Voltar" andam pelos passos; a tecla Enter e o botão de voltar do celular ou do navegador também. Nada do que foi escrito se perde ao voltar. |
| RF-362 | As fotos são escolhidas na criação, antes do pagamento, e sobem sozinhas para o álbum quando o anúncio é criado. |
| RF-363 | A tela do anúncio segue a ordem pedida: Visitas, Texto e formatação, Álbum de fotos, Mensagens recebidas, Divulgar e Pagamento. Cada parte abre e fecha, com o resumo ao lado do nome (quantas fotos, quantas mensagens). Vale em Minha conta e no Painel. |
| RF-364 | Os textos de explicação que repetem o que o botão ou o campo já diz saem da criação, da tela do anúncio, da escolha do plano e do kit de divulgação. |

### Avisos que vendem (feature 034)

| ID | Requisito |
|---|---|
| RF-350 | "Falta o Pix": quem criou o anúncio e não pagou recebe, uma vez, o e-mail para pagar na tela do anúncio. |
| RF-351 | "Anúncio parado": no ar há 5 dias ou mais, sem mensagem nos últimos 5 dias, recebe, uma vez por prazo, as visitas e sugestões (baixar o preço, pôr fotos, divulgar). |
| RF-352 | "Conta sem anúncio": conta confirmada há pelo menos 1 dia, sem anúncio, recebe, uma vez, o convite a escrever, com os dias do banco quando houver. |
| RF-353 | O aviso de vencimento conta também as mensagens recebidas. |
| RF-354 | Os avisos saem na rodada diária, junto com o aviso de vencimento. |

### Visitas do site no Painel (feature 033)

| ID | Requisito |
|---|---|
| RF-340 | O site conta as visitas de todas as suas páginas, menos o Painel. |
| RF-341 | Painel → Resumo mostra as visitas de hoje, dos últimos 7 e dos últimos 30 dias: pessoas, páginas vistas e visitas às páginas de anúncio. |
| RF-342 | Gráfico das páginas vistas em cada um dos últimos 30 dias, com as pessoas na leitura de cada dia. |
| RF-343 | O Resumo diz desde quando o site conta as visitas. |

### Anúncio antes da conta (feature 032)

| ID | Requisito |
|---|---|
| RF-330 | "Anunciar" abre o editor sem conta, em `/anunciar`, com a prévia no caderno. |
| RF-331 | "Continuar para publicar" guarda o anúncio neste aparelho e leva a criar a conta, ou a entrar. |
| RF-332 | Depois do código do e-mail, ou de entrar, a pessoa volta ao anúncio preenchido em "Novo anúncio" e publica pelo Pix ou com os dias do banco. |
| RF-333 | A criação da conta já vem com a cidade do anúncio e o aviso de que ele está guardado. |
| RF-334 | Os links de anunciar das páginas públicas levam a `/anunciar`, com cidade, seção e plano. |

### Mais peças para as redes (feature 031)

| ID | Requisito |
|---|---|
| RF-320 | Postagem (1080 × 1350) e status (1080 × 1920) para seis seções (Veículos, Imóveis, Serviços Profissionais, Empregos e Formação Profissional, Para Sua Casa, Celulares e Tablets), com o QR do caderno da seção em Brasília. |
| RF-321 | Postagem com o índice das seções do caderno. |
| RF-322 | Carrossel "5 dicas para vender rápido", com 7 imagens. |
| RF-323 | Carrossel "Compre com segurança", com 6 imagens. |
| RF-324 | Para imprimir em A4: cartaz de mural com 10 tiras de destacar e folha com 4 panfletos. |
| RF-325 | Legendas prontas dos carrosséis e das postagens de seção. |

## Regras de negócio

| ID | Regra |
|---|---|
| RN-01 | E-mail único por conta. |
| RN-02 | CPF válido e único por conta. |
| RN-03 | Login: 10 falhas por IP em 15 minutos bloqueiam novas tentativas. Mesma mensagem para e-mail inexistente e senha errada. |
| RN-04 | A cidade precisa existir no catálogo do IBGE e pertencer à UF escolhida. |
| RN-10 | Anúncio nasce "aguardando pagamento", com a cobrança já aberta. |
| RN-11 | Texto e formatação mudam a qualquer momento; o prazo no ar não muda com a edição. |
| RN-12 | Pagar de novo soma dias: se ainda está no ar, os dias entram depois do fim atual; se expirou, contam a partir da confirmação. |
| RN-13 | Está no ar = publicado e com expiração no futuro. Expira sozinho, sem agendador. |
| RN-14 | Anúncio removido sai do caderno na hora e tem as cobranças pendentes canceladas. Só o admin restaura. |
| RN-17 | Só anúncio no ar recebe mensagem. |
| RN-18 | No máximo 3 mensagens do mesmo contato para o mesmo anúncio em 24 horas. Campo-isca contra robôs. |
| RN-20 | Preço padrão: R$ 1,00 por 7 dias, configurável pelo admin. |
| RN-21 | No máximo uma cobrança pendente por anúncio; o valor é o da tabela no momento da cobrança. |
| RN-22 | Confirmar o pagamento e publicar o anúncio acontecem na mesma transação; um pagamento não é confirmado duas vezes. |
| RN-31 | Categoria com anúncios não é excluída, só desativada. Quem já anunciava nela continua podendo editar. |
| RN-84 | A cobrança automática é uma ordem da API de Orders do Mercado Pago. Só a ordem `processed` confirma; `failed`, `canceled`, `refunded`, `charged_back` e `expired` contam como recusada; qualquer outra situação segue pendente. |
| RN-85 | O valor conferido na confirmação automática é o `total_paid_amount` da ordem (na falta dele, o `total_amount`). |
| RN-86 | O webhook só processa aviso do tipo `order` com identificador de ordem (`ORD…`). Os demais recebem 200 e são ignorados. |
| RN-87 | Cobrança do gateway cancelada aqui (troca de plano ou período, Pix vencido, anúncio removido, cortesia) é cancelada também no Mercado Pago. Falha do gateway não impede o cancelamento daqui. |
| RN-88 | Se o Pix já foi pago, a cobrança não é cancelada: troca de plano e cortesia são recusadas e a confirmação segue o caminho normal. |
| RN-89 | Pix aprovado em cobrança já cancelada aqui não publica nada e fica registrado como `PAGO_APOS_CANCELAMENTO` para o admin resolver. |
| RN-90 | O aviso da tela do anúncio recém-criado acompanha o pagamento: com o Pix em aberto, pede o pagamento; depois de pago, diz que o pagamento foi confirmado e até quando o anúncio fica no caderno. A tela nunca pede Pix de anúncio que já está no ar. |
| RN-100 | O aviso por e-mail nunca impede a mensagem: falha no envio vai para o log e a mensagem continua gravada. |
| RN-101 | No máximo 10 avisos por anúncio em 24 horas, contados pelas mensagens recebidas; o décimo diz que as próximas ficam só em Minha conta. |
| RN-102 | O aviso vai só para o e-mail da conta do dono e não leva CPF nem celular dele. |
| RN-103 | Nome e texto de quem escreveu entram no e-mail como texto, nunca como HTML; o endereço de resposta só é usado em formato simples. |
| RN-104 | Dono com a conta desativada não recebe aviso. |
| RN-105 | Todo aviso traz o lembrete: o site não pede pagamento, código nem senha por mensagem. |
| RN-106 | Servidor de envio: SMTP informado (`SMTP_HOST`, `SMTP_USER` ou `SMTP_PASS`) tem preferência; sem ele, vale o Resend (`RESEND_API_KEY`); sem nenhum, o aviso fica desligado. |
| RN-107 | No Resend o remetente é `noreply@karollynemorais.com.br`; `EMAIL_FROM` troca o endereço (`endereco@dominio` ou `Nome <endereco@dominio>`), e em formato inválido desliga o aviso. O nome exibido é sempre o do site. |
| RN-110 | Os dados estruturados só repetem o que a página mostra a qualquer visitante; nunca nome, CPF, e-mail ou celular do dono. |
| RN-111 | Anúncio sem preço não vira produto nos dados estruturados; fica só a trilha. |
| RN-112 | Anúncio de Empregos e Formação Profissional não vira produto nos dados estruturados. |
| RN-113 | O texto do anunciante entra no JSON-LD com `<`, `>` e `&` escapados (`<`, `>`, `&`), para nunca fechar o bloco nem virar código. |
| RN-114 | O sitemap leva no máximo 40.000 anúncios, os publicados mais recentemente primeiro. |
| RN-120 | Um aviso de vencimento por prazo: o anúncio guarda a data de fim já avisada; renovar muda a data e o prazo novo ganha o seu aviso. Rodar duas vezes não manda dois e-mails. |
| RN-121 | Falha no envio do aviso de vencimento desfaz a marca, e o anúncio volta na rodada seguinte. |
| RN-122 | Não recebem aviso de vencimento: conta desativada e endereço em domínio reservado para teste (`.test`, `.example`, `.invalid`, `.localhost`, `example.com`, `example.net`, `example.org`). |
| RN-123 | A rota da tarefa só roda com o segredo do agendador (`CRON_SECRET`); sem a variável, recusa sempre. |
| RN-124 | No máximo 200 avisos de vencimento por rodada. |
| RN-125 | A carta do vencimento só leva o primeiro nome do dono e lembra que renovar é sempre pelo site. |
| RN-130 | Não contam como visita: o dono logado vendo o próprio anúncio, o administrador logado, robôs e prévias de link, aviso vindo de outro site e anúncio fora do ar. |
| RN-131 | O IP nunca é gravado: a pessoa é uma chave HMAC-SHA-256 do anúncio, do IP (IPv6 pela rede /64) e do navegador, com o segredo `VISITAS_SEGREDO`. A chave muda de um anúncio para outro. |
| RN-132 | A cidade da visita é a aproximada da conexão, informada pela Vercel; fica gravado só cidade, UF e país, e a tela avisa que é aproximada. |
| RN-133 | O dia das visitas é o de Brasília. |
| RN-134 | O navegador avisa no máximo uma visita a cada 30 minutos por anúncio; no servidor, a mesma pessoa soma no máximo 20 visitas por dia em cada anúncio. |
| RN-135 | Sem o segredo, só o total de visitas é somado, e a tela não mostra pessoas nem cidades. |
| RN-136 | O total de visitas continua do número que cada anúncio já tinha; pessoas, dias e cidades contam desde 12/11/2026. |
| RN-140 | Desativado é fora do caderno: não aparece na seção nem no sitemap, a página pública diz que está fora do ar, não recebe mensagem e não conta visita. Texto, fotos, visitas e pagamentos ficam. |
| RN-141 | O prazo pago continua correndo enquanto o anúncio está desativado; ativar devolve o anúncio ao caderno até a mesma data de antes. |
| RN-142 | Só se desativa anúncio no ar, e só se ativa desativado com prazo. Desativado com prazo vencido aparece como Expirado e volta pela renovação. |
| RN-143 | Pagar a renovação (ou a cortesia) de um desativado o põe no ar; os dias somam ao fim atual se ele ainda não passou (RN-12). |
| RN-144 | Desativado não recebe o e-mail "seu anúncio sai do caderno amanhã". |
| RN-145 | Dono e administrador desativam e ativam; removido e aguardando o primeiro pagamento, não. |
| RN-150 | O código tem 6 números aleatórios, vale 15 minutos e fica no banco só como hash. |
| RN-151 | No máximo 5 tentativas erradas por código; depois, só pedindo outro. |
| RN-152 | Outro código só 60 segundos depois do anterior, e no máximo 5 por hora por conta e finalidade; o novo invalida o anterior. |
| RN-153 | Cada código serve a uma finalidade (cadastro, troca de e-mail, senha nova) e a um uso. |
| RN-154 | As contas anteriores à feature 016 e o administrador do seed contam como confirmados. |
| RN-155 | Para "um e-mail por conta", o que vem depois do `+` não conta, e no Gmail os pontos também não. |
| RN-156 | "Esqueci a senha" responde igual exista ou não a conta; o código só sai para conta ativa, depois da resposta. |
| RN-157 | Criar a senha nova pelo código também confirma o e-mail. |
| RN-158 | Sem servidor de e-mail o código não sai e a tela avisa; fora da produção, a carta vai para o terminal. |
| RN-159 | A carta do código leva só o primeiro nome, diz para que serve e lembra que o site nunca pede o código por telefone ou mensagem. |
| RN-170 | O banco guarda dias de dois tipos: sem foto (plano Simples) e com foto (plano Com foto). |
| RN-171 | Usar dias do banco publica ou prolonga no plano do tipo de dia usado; anúncio Com foto em prazo só recebe dias com foto. |
| RN-172 | Anúncio novo ou vencido usa no mínimo 7 dias do banco; anúncio em prazo (no ar ou desativado) aceita a partir de 1. |
| RN-173 | Nunca se usa mais do que o saldo; o desconto é condicionado ao saldo, e se a publicação falhar os dias voltam, com registro. |
| RN-174 | Presente de boas-vindas: 7 dias sem foto e 7 com foto, uma vez, ao confirmar o e-mail; não ganham administrador, conta desativada e e-mail de teste; desligado no Painel, ninguém ganha. |
| RN-175 | As contas de anunciante existentes em 2026-11-15, ativas e sem e-mail de teste, receberam o presente na migration. |
| RN-176 | No máximo 5 contas novas pela mesma conexão em 24 horas; a conexão do cadastro fica guardada. |
| RN-177 | Os dias do banco não vencem. |
| RN-178 | Toda entrada e saída do banco fica no extrato. |
| RN-179 | Usar dias do banco cancela a cobrança Pix em aberto do anúncio; se o Pix já foi pago, o uso é recusado e os dias voltam. |
| RN-180 | Tabela proporcional: o dia custa o mesmo em 7, 15 e 30 dias (sem foto R$ 1,00, R$ 2,14, R$ 4,29; com foto R$ 10,00, R$ 21,43, R$ 42,86); 10 e 20 dias saíram da venda. |
| RN-181 | O uso do banco aparece nos pagamentos do anúncio como "Dias do banco", com valor zero. |
| RN-182 | O vencido (publicado ou desativado com o prazo passado) fica guardado por 180 dias contados do fim do prazo, podendo ser editado e renovado como está; renovar muda o fim, e a contagem recomeça. |
| RN-183 | As mensagens do vencido ficam para leitura por 90 dias contados do fim do prazo e depois são apagadas; renovando, o anúncio volta a receber mensagens e as que existiam continuam. |
| RN-184 | O anúncio que nunca foi ao ar é apagado 180 dias depois de criado, sem e-mail. |
| RN-185 | Apagar tira o anúncio de Minha conta e apaga título, texto, preço, fotos (também no Cloudinary), mensagens e visitas por pessoa; ficam código (nunca reaproveitado), cidade, seção, plano, datas, total de visitas, a resposta do "Fechou negócio?" e os pagamentos. |
| RN-186 | Antes de apagar, a cobrança Pix em aberto é cancelada, também no Mercado Pago; se o Pix já foi pago, o anúncio não é apagado nessa rodada. |
| RN-187 | Um e-mail antes de apagar por fim de prazo; rodar duas vezes não manda dois. Não recebem conta desativada e e-mail de teste (RN-122); sem servidor de e-mail nada é enviado nem marcado; a falha desfaz a marca. |
| RN-188 | Anúncio removido não entra na limpeza. |
| RN-189 | Apagado não volta: não se edita, não se renova, não recebe fotos, mensagens nem pagamento. Por rodada, no máximo 100 anúncios apagados e 200 e-mails. |
| RN-200 | As imagens do kit só existem para anúncio no ar; fora do ar, "não encontrado". |
| RN-201 | Imagens e texto pronto mostram só o que a página pública mostra; nunca dados do dono. |
| RN-202 | A foto entra só se o anúncio tiver foto; sem foto, o texto sai maior. |
| RN-203 | O texto do anúncio entra resumido sem cortar palavra, com reticências. |
| RN-204 | O link das imagens e do texto é sempre o link curto. |
| RN-250 | 5 convites por conta, para sempre; o vencido e o cancelado voltam. |
| RN-251 | O convite vale 30 dias. |
| RN-252 | O convite por e-mail só vale para a conta criada com aquele e-mail; o do WhatsApp, para quem tiver o link. |
| RN-253 | Não se convida e-mail que já tem conta nem o próprio. |
| RN-254 | O prêmio sai uma vez por convite, na primeira publicação de quem foi convidado, e entra no extrato do banco. |
| RN-255 | Com os convites desligados, não se criam convites e os links não ligam contas; o prêmio de quem já aceitou continua. |
| RN-256 | O banco guarda só o hash do código do link. |
| RN-257 | Quem foi convidado ganha o presente de boas-vindas de toda conta nova, sem dias a mais. |
| RN-220 | O QR Code leva sempre ao link curto do anúncio. |
| RN-221 | QR em tinta preta sobre branco, com margem e correção de erro média. |
| RN-222 | Os quadrinhos do caderno, da seção e da pesquisa não têm QR Code. |
| RN-223 | O arquivo do QR só existe para anúncio no ar. |
| RN-210 | Só se pergunta "Fechou negócio?" sobre anúncio que já esteve no caderno e não foi removido. |
| RN-211 | Só o dono responde; a resposta fica gravada com a data e vale a última. |
| RN-212 | Responder não muda a situação do anúncio; tirar do caderno é escolha à parte. |
| RN-190 | O cartaz já vem com VENDE-SE, menos em Empregos, Serviços, Festas e Eventos, Turismo e Lazer e Música, Arte e Cultura, que vêm com CLASSIFICADOS. |
| RN-191 | A palavra escolhida vai no endereço (`?titulo=`) e não fica gravada no anúncio; valor desconhecido vale como o padrão da seção. |
| RN-192 | Voltar ao cartaz antigo em todas as seções é trocar o padrão no domínio (`tituloPadraoDoCartaz`). |
| RN-230 | A cidade do cabeçalho vem do endereço ou, no anúncio, da cidade do anúncio; cidade que não existe e anúncio fora do ar mostram TODO O BRASIL. |
| RN-231 | O texto do lugar sai de uma função só (`lugarDoCabecalho`): "Cidade · UF", ou "Todo o Brasil" sem cidade. |
| RN-232 | DIGITAIS DO BRASIL acompanha o tamanho da manchete e divide o espaço entre as letras por igual; entre as palavras o espaço é maior. |
| RN-240 | Espera contato a conta de anunciante sem e-mail confirmado, criada há mais de 1 hora, que ainda não recebeu o e-mail de continuar ou desistir. |
| RN-241 | O link leva um código aleatório e o banco guarda só o hash; mandar de novo troca o código e recomeça o prazo. |
| RN-242 | Abrir o link não muda nada; a escolha só vale com o clique no botão da página. |
| RN-243 | Só se apaga conta de anunciante sem e-mail confirmado, sem anúncio e sem pagamento. |
| RN-244 | Apagar leva junto sessões, códigos e extrato do banco de dias; convite aceito pela conta fica sem conta ligada. |
| RN-245 | O prazo é de 7 dias depois do último e-mail, e a carta diz a data. |
| RN-246 | Corrigir o e-mail na tela do código invalida o link mandado ao endereço antigo. |
| RN-247 | Sem servidor de e-mail ou com falha no envio, nada fica registrado e o botão avisa. |
| RN-248 | A carta leva só o primeiro nome, a data do cadastro, os dois caminhos e o prazo. |
| RN-260 | Anúncio do administrador: sem limite de quantidade e sem cobrança; cada um fica registrado como cortesia de valor zero, sem prazo (a cortesia de 0 dias). Só a cortesia pode ter 0 dias. |
| RN-261 | "Sem prazo" só vale para anúncio da conta do administrador que publica; anúncio de anunciante ou de parceiro continua com 1 a 365 dias na cortesia. |
| RN-262 | O anúncio sem prazo não vence: não recebe o aviso de vencimento, não vira expirado e não é apagado pela rodada diária. Sai do caderno só quando o administrador desativa ou remove. |
| RN-263 | Os planos seguem na ordem de sempre (RN-50); dentro do mesmo plano, os pagos vêm antes dos sem prazo. A Vitrine é o topo da seção, então quem pagou Vitrine fica acima de um Vitrine do administrador. |
| RN-264 | Desativar o sem prazo não deixa prazo correndo; ativar põe de volta, ainda sem prazo. |
| RN-265 | Trocar "sem prazo" por dias conta os dias a partir de agora. |
| RN-266 | Os dados para o Google do anúncio sem prazo não levam data de validade do preço. |
| RN-270 | Só se guarda o preço que esteve no ar: a troca conta quando o anúncio está no ar na hora em que o preço muda. |
| RN-271 | Pôr, tirar ou repetir o preço não é troca. |
| RN-272 | O anúncio guarda no máximo 3 preços anteriores; o quarto empurra o mais antigo para fora. |
| RN-273 | Só aparece riscado o preço antigo maior que o atual; um mesmo valor aparece uma vez só. |
| RN-274 | Anúncio sem preço não mostra preço antigo. |
| RN-275 | O anúncio apagado pela rodada diária perde também os preços anteriores. |
| RN-276 | Os dados para o Google continuam só com o preço atual. |
| RN-280 | Só o administrador corrige o e-mail de outra conta. |
| RN-281 | O endereço corrigido precisa ser válido e não pode estar em outra conta, nem escrito de outro jeito (RN-155). |
| RN-282 | Corrigir o e-mail não muda a confirmação da conta. |
| RN-283 | Os códigos em aberto e o link de continuar ou desistir mandados ao endereço antigo deixam de valer. |
| RN-284 | A senha, as sessões e os anúncios da conta não mudam. |
| RN-290 | Na edição entram os anúncios no ar na hora, na ordem do caderno; na da cidade, as seções na ordem do caderno, até 8 anúncios de cada uma. |
| RN-291 | A edição tem número e semana: de domingo, 0h, a sábado, 23h59, na hora de Brasília; a nº 1 é a semana de 8/11/2026. |
| RN-292 | Cada imagem leva até 6 anúncios (grupos) ou 8 (status); com mais, a edição sai em partes divididas por igual. No máximo 60 anúncios por edição, também no A4. |
| RN-293 | De cada anúncio, a edição mostra só o que a página pública mostra: título, começo do texto, preço e o último preço anterior maior que o atual, riscado. |
| RN-294 | O QR Code e o link da edição levam ao caderno da cidade, ou ao da seção. |
| RN-295 | Sem anúncio no ar, a página da edição diz isso e chama para anunciar, sem imagem e sem A4; seção que não existe dá "não encontrado". |
| RN-296 | A edição não fica guardada: é montada na hora, com o que está no ar. |
| RN-297 | Na imagem da edição, o espaço sem anúncio vira "Anuncie aqui", com o preço para anunciar. |
| RN-300 | Links, QR Codes, canonical, mapa do site, texto pronto, imagens de divulgação, cartaz, Edição da semana, e-mails e aviso do gateway usam `classificadosdigitaisbr.com.br`. |
| RN-301 | `www.classificadosdigitaisbr.com.br` e `classificadosdigitaisbrasil.vercel.app` levam ao domínio do site, com o mesmo caminho e a mesma busca (308). |
| RN-302 | `/api` não é redirecionado: o aviso do gateway é um POST, e o gateway não segue redirecionamento. |
| RN-303 | `classificadosdigitalbrasil.vercel.app` continua fora do projeto (decisão de 30/11). |
| RN-310 | Toda peça e todo texto da marca usam o endereço do site e o menor preço à venda, lido na hora. |
| RN-311 | As peças da marca seguem o design system (papel branco, tinta preta, Anton, Oswald e PT Serif), com textos objetivos, sem slogan. |
| RN-312 | O logo e a sigla redondos têm fundo transparente fora do círculo; as fotos de perfil são quadradas, com o desenho dentro do círculo que a rede recorta. |
| RN-313 | No banner do YouTube, o texto fica em 1546 × 423, no centro; nas capas do LinkedIn, longe do canto da foto do perfil; na do Facebook, no centro. |
| RN-314 | As imagens da marca ficam em `/marca/<arquivo>.png`, públicas, em cache por 1 hora; arquivo fora do catálogo dá "não encontrado". |
| RN-315 | A bio do Instagram tem no máximo 150 caracteres. |
| RN-316 | No SVG da marca, as letras e o QR Code são vetor; o SVG fica em `/marca/<arquivo>.svg`. |
| RN-370 | Ordem da lista: primeiro o que espera pagamento, depois os que estão no ar, depois os desativados; em cada grupo, do mais novo para o mais antigo. Os expirados, do que venceu por último para o mais antigo. |
| RN-371 | O botão segue a situação. Pix em aberto: pagar. Aguardando sem Pix em aberto: pôr no caderno. No ar: divulgar; nos últimos 3 dias do prazo, renovar. Desativado: ativar. Expirado: renovar. |
| RN-372 | A mensagem nova aparece com destaque na linha e leva direto às mensagens. |
| RN-373 | *Expirados* começa fechado quando há outro anúncio na lista, e aberto quando só há vencidos. |
| RN-374 | O vencido mostra o dia em que venceu e até quando fica guardado; o prazo das mensagens só aparece quando há mensagem para ler (RN-182, RN-183). |
| RN-360 | Cada passo confere só o que é dele, com as mesmas regras do anúncio (RN-10): com erro, a pessoa não avança. A conferência que vale continua no servidor, ao publicar; se ele recusar um campo, a tela volta ao passo do campo. |
| RN-361 | A criação começa no primeiro passo que falta preencher. Quem vem de "Anunciar aqui", com seção e cidade, começa no título; quem volta com o anúncio guardado (feature 032) começa em "publicar". |
| RN-362 | Preço, formatação e fotos são opcionais. |
| RN-363 | As fotos escolhidas antes de o anúncio existir ficam só neste aparelho, por até 3 dias, como o anúncio guardado (RN-332). Saem daqui quando sobem para o álbum. |
| RN-364 | Escolher foto marca o plano com foto, e o passo das fotos diz o preço antes da escolha. A pessoa pode trocar o plano; num plano sem foto, a tela avisa que as fotos ficam de fora. |
| RN-365 | Ao mudar de passo, um segundo toque no mesmo lugar não publica o anúncio. |
| RN-366 | Na tela do anúncio, abre sozinho o que a pessoa precisa ver: o pagamento, quando o anúncio espera o Pix ou venceu; as mensagens, quando há mensagem nova; as visitas, quando o prazo está correndo. O link que aponta para uma parte (dos e-mails e da lista) abre essa parte. Logo depois de criar, as visitas não aparecem. |
| RN-350 | "Falta o Pix": aguardando pagamento, nunca publicado, criado entre 6 horas e 7 dias atrás. |
| RN-351 | "Anúncio parado" só com mais de 36 horas até o fim do prazo; não vale para o sem prazo do administrador. |
| RN-352 | "Conta sem anúncio": anunciante ativo, confirmado entre 1 e 14 dias atrás, sem nenhum anúncio. |
| RN-353 | Cada aviso sai uma vez (Pix e conta, uma vez; parado, uma vez por prazo); marca antes de enviar e desfaz se falhar. |
| RN-354 | Conta desativada ou e-mail de teste não recebem, e a marca fica. |
| RN-355 | No máximo 100 e-mails de cada aviso por rodada. |
| RN-356 | Só o primeiro nome; o pagamento é sempre pelo site. |
| RN-357 | Sem servidor de e-mail, nada é enviado nem marcado. |
| RN-340 | A pessoa é o HMAC da feature 013 (RN-131), com "site" no lugar do anúncio; sem IP guardado. |
| RN-341 | Não contam robôs, prévias de link, o administrador logado e pedidos de fora do site. |
| RN-342 | Recarregar a mesma página só conta de novo depois de 30 minutos; no máximo 300 páginas por pessoa no dia. |
| RN-343 | Dia de Brasília; os períodos terminam hoje; a pessoa conta uma vez por período. |
| RN-344 | Sem `VISITAS_SEGREDO`, nada é contado e o Resumo avisa que a contagem está desligada. |
| RN-330 | O anúncio guardado é conferido como um anúncio de verdade antes de ser guardado; com erro, a pessoa corrige no editor. |
| RN-331 | O anúncio guardado não é anúncio: sem código, sem página, sem cobrança. Sem conta com e-mail confirmado, ninguém cria nem paga anúncio (RF-151). |
| RN-332 | O anúncio guardado fica num cookie só deste navegador, por 3 dias, sem dado pessoal; sai ao publicar. |
| RN-333 | Quem já entrou com o e-mail confirmado vai de `/anunciar` ao "Novo anúncio"; o administrador, ao do Painel. |
| RN-334 | Na publicação, o anúncio que veio guardado é conferido de novo, como qualquer anúncio. |
| RN-335 | "Novo anúncio" só vem preenchido pelo caminho da publicação (`?rascunho=1`); pelo menu, começa em branco. |
| RN-320 | O QR e o endereço da peça de seção levam ao caderno da seção em Brasília; se a seção não estiver entre as ativas, ao caderno de Brasília. |
| RN-321 | O índice mostra as seções ativas, na ordem do caderno, lidas na hora; sem banco, as seções iniciais. |
| RN-322 | As peças só prometem o que o site faz: não dizem que anunciar é grátis; "sem taxa sobre a venda" vale porque o site não intermedeia a venda. |
| RN-323 | As peças de imprimir têm margem para a impressora e saem também em SVG. |
| RN-324 | As peças novas usam o mesmo catálogo, endereço, cache e "não encontrado" da feature 030. |

## Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF-01 | Toda consulta de anúncios do site é de uma cidade e uma seção, com índice `(cidadeCodigo, categoriaId, situacao, expiraEm)`. A página da cidade faz uma consulta limitada por seção que tem anúncio; a capa não consulta anúncios. |
| RNF-02 | Fotos entregues pelo Cloudinary com formato e qualidade automáticos. |
| RNF-03 | Funciona no celular com 16 px de margem e sem rolagem horizontal. |
| RNF-04 | Cabeçalhos de segurança (CSP, X-Frame-Options, nosniff). |
| RNF-05 | Termos de uso e privacidade publicados em `/termos`. |
| RNF-06 | As funções do site rodam na mesma região do banco (São Paulo, `gru1`), para cada consulta não atravessar o continente (ADR-19). |
| RNF-07 | O site tem um endereço só, o domínio próprio `classificadosdigitaisbr.com.br`: links, QR Codes, canonical, mapa do site, e-mails e aviso do gateway usam ele. O `www` e o `classificadosdigitaisbrasil.vercel.app` levam a ele; o `classificadosdigitalbrasil.vercel.app` não fica no projeto da Vercel (ADR-30, ADR-31). |
