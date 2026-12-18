# Handoff — 2026-12-09

## Acesso a pedidos antigos — 2026-12-11

Minhas Consultas prioriza o acesso por e-mail. O campo de código permanente foi retirado da tela principal e aparece somente ao expandir Acessar pedido antigo. Build e diff conferidos.

## Ativação do acesso por e-mail — 2026-12-11

Resend e OTP ativados no Railway com o remetente aprovado pelo responsável. O backend confirmou `emailAuth=true` e `emailAccess=true` para a Básica de R$ 1,90. Não houve envio de teste. A entrega de código aguarda confirmação pelo destinatário. Prévia tarifada e Procedência seguem desativados.

## Experiência comercial V1 — 2026-12-11

O código integra API Placas, Turnstile, origem autenticada pelo BFF, orçamento independente, cache opcional e observabilidade agregada. A interface tem identificação gratuita, categorias bloqueadas, planos na mesma página, OTP e Minhas Consultas. O fluxo V1 oferece Procedência após liberação, e a Básica continua disponível enquanto a V1 estiver desligada. Mudanças aditivas 018–020.

Builds e `git diff --check` passaram. As suítes unitárias passaram com 42 testes no backend e 8 no frontend. Playwright com fixtures passou a 375 e 1440 px. A auditoria das dependências de produção retornou zero alertas após elevar Zod a 4.6.7 no backend. O plano em `docs/UX_REDESIGN.md` reúne configuração, licenças e rollback.

A integração offline em PostgreSQL 17 descartável aplicou as migrações até 020 duas vezes. Validou prévia concorrente em duas instâncias, cache, limites, rejeição de Turnstile inválido e repetido, OTP, isolamento de titularidade, preferência, webhook idempotente, geração e estorno. Confirmou a compra simulada do Procedência com a cota de prévia esgotada. As métricas agregadas foram verificadas com bearer e fixtures.

Railway confirmou backend `cb6f95b` e frontend `128ae14` com status SUCCESS. Os serviços seguem `release/commercial-v1`. Os endpoints públicos de prontidão, catálogo, prévia, consulta e histórico responderam HTTP 200. O catálogo confirmou somente a Básica a R$ 1,90, com V1, prévia e autenticação por e-mail desligadas.

As flags novas permanecem desativadas. Nenhuma consulta tarifada, compra, recarga, envio real de e-mail ou contratação foi realizada.

## Decisões sobre o novo fluxo — 2026-12-10

Prévia gratuita com custo zero, Procedência pago e remetente ativo no Resend informado pelo responsável. A revisão dos documentos encontrou apenas identificação Placadata tarifada. Falta identificar o fornecedor gratuito e confirmar termos e franquia antes de implementar o adaptador. Sem alterações no runtime, envio, deploy ou consumo de créditos.

## Remodelação implementada em branch isolada — 2026-12-10

Plano em `docs/UX_REDESIGN.md`. Backend e frontend integram prévia de identificação sob orçamento, OTP e sessão de e-mail, checkout pelo proprietário verificado e histórico com compatibilidade dos pedidos antigos. Branch `feature/ux-redesign`, sem deploy e com as flags novas desativadas por padrão. Falta confirmar remetente, subcota e valor comercial da oferta de desbloqueio antes da abertura. Backend `f210059`. Build estático, TypeScript e `git diff --check` passaram no frontend. Sem validação funcional, teste com dados reais, pagamento ou envio de e-mail.

## Planejamento da remodelação — 2026-12-10

Plano em `docs/UX_REDESIGN.md`, com referência comercial pública, componentes do Personal MVP e revisão de código e documentação nas bases backend `beca909` e frontend `fdc7721`. Branch `docs/ux-redesign` separada do deploy automático. Verificação documental e `git diff --check`. Nenhuma alteração de runtime, chamada comercial, envio de e-mail, teste funcional ou deploy.

## Remoção da simulação pública — 2026-12-10

As páginas e APIs de demonstração foram removidas. A página inicial e os componentes de checkout, acompanhamento e resultado usam o fluxo produtivo. Os pedidos existentes seguem nas rotas de acompanhamento e acesso. A Básica é a única oferta ativa. A migração de dados e as flags de venda não foram alteradas nesta etapa. Nenhuma compra, consulta paga ou recarga foi realizada.

## Página inicial alinhada à referência — 2026-12-10

A página inicial usa fundo claro, entrada de placa ao lado da ação no desktop, exemplo ilustrativo num painel azul e cartões de planos abaixo. O formulário reutiliza o checkout avulso e a consulta pública existente enquanto a venda está fechada. Os valores dos cartões vêm do catálogo do backend e os planos inativos aparecem como Em breve. O exemplo veicular na página é identificado como demonstração.

Validado com `git diff --check` e `npm run build`. Nenhuma configuração de venda foi alterada.

## Interface do protótipo — 2026-12-10

As seis referências da branch `design/prototipo-mobile` (`7b412a6`) orientam a página inicial responsiva, o controle de placa, a confirmação, o histórico e a identidade do veículo no resultado. O formulário mantém o catálogo do backend e o fluxo de recuperação existente. A confirmação mostra a placa e o total antes de pagar. Dados reais do veículo seguem após a confirmação de pagamento no fluxo avulso. O acompanhamento conserva a atualização manual e a demonstração usa dados fictícios.

`git diff --check` e `npm run build` passaram. Sem alteração de flags, pagamento, consulta comercial ou envio de e-mail.

## Prévia da consulta avulsa — 2026-12-10

A rota `/demo/consulta` usa os componentes do novo checkout e do acompanhamento. As opções e preços vêm do catálogo público. A criação de pedido, o código e a confirmação são fictícios e mantidos no navegador, sem chamar o checkout real, a Placadata ou o Resend. A entrada também está disponível em `/demo`.

`npm run build` e `git diff --check` passaram. O checkout real continua condicionado à configuração do webhook, ao agendador privado do worker e ao teto diário da Placadata.

## Consulta avulsa sem e-mail — 2026-12-10

Backend `b850c52` e frontend `2922866` implantados no Railway com status SUCCESS. O catálogo público confirmou Básica de 190 centavos inativa e checkout fechado. A página `/minhas-consultas` respondeu HTTP 200. A consulta pública gratuita anterior continua disponível até a ativação autorizada do novo fluxo.

O checkout avulso coleta a placa e o plano. O cliente recebe o código na tela antes de seguir para o Mercado Pago. Em `/minhas-consultas`, o cookie vincula os pedidos ao navegador por até 30 dias desde o pedido. Recuperar por código abre uma consulta sem conceder desconto nem inseri-la no histórico. O código é derivado no servidor e somente o hash é persistido. A geração avulsa entrega diretamente na tela, sem criar tarefa de e-mail. O fluxo antigo permanece disponível para pedidos legados.

A migração 013 cadastra a Básica inativa por 190 centavos. O servidor calcula 12% para outra placa a partir de um relatório elegível do mesmo navegador, com arredondamento em centavos. O upgrade da mesma placa da Básica para Procedência deduz o valor efetivamente pago sem acumular o desconto. O checkout usa o preço gravado no pedido. O worker só faz a chamada paga depois da conciliação do pagamento, com reserva única e teto diário separado para pedidos avulsos.

`GUEST_ORDERS_ENABLED` permanece desligada por padrão. Ao ligá-la, a consulta real pública gratuita e o checkout público legado ficam bloqueados. Para liberar a Básica, confirmar webhook de produção, disparo privado do worker, `GUEST_DAILY_PROVIDER_LIMIT_CENTS`, demais variáveis de pagamento e worker, e ativar `products.basic` no banco. O Resend fica fora dos requisitos avulsos. Respeitar as liberações próprias dos planos de histórico.

Os builds dos dois repositórios e `git diff --check` foram executados. Sem pagamento, chamada paga, e-mail ou homologação nesta etapa.

## Deploy automático por branch — 2026-12-10

O Railway segue as branches `feature/offline-safety` no backend e `feature/offline-mvp` no frontend, sem commit fixado. A reconexão implantou `8f216e3` e `4e089b1`, respectivamente, com status SUCCESS. Cada push às branches vinculadas aciona o deploy do serviço correspondente. Nenhuma variável comercial foi alterada.

## Ondas 3 a 7 — Preparação comercial — 2026-12-10

Backend `b66f54d` e frontend `f814b8f`. O responsável adiou a configuração do Resend e autorizou avançar nas demais ondas. Checkout permanece fechado.

- **Onda 3 · Parcial.** O backend documenta o Procedência a R$ 12,90, critérios de cobertura, cálculo da margem e a sequência para operação com Mercado Pago em produção. R$ 1,90 é a referência pública para o histórico, sujeita à confirmação na conta e licença da Placadata. Faltam a tarifa efetiva do Mercado Pago e a aprovação de termos, privacidade, cancelamento, suporte e retenção.
- **Onda 4 · Adiada.** A pausa de novas vendas usa `CHECKOUT_RELEASE_READY`. A liberação depende da entrega, do worker privado e da autorização de venda. Nenhum pedido iniciado.
- **Onda 5 · Parcial.** O worker encaminha o Completo sem ficha técnica ou histórico FIPE verificável para revisão quando ambos faltam. O checkout impede a venda do Completo da CredPro enquanto esse adaptador não entregar complementos verificáveis. R$ 29,90 segue como referência. Faltam aprovação do preço e confirmação de cobertura, licença e custo.
- **Onda 6 · Parcial.** Para pedidos existentes com recall contratado, a ausência de cobertura confirmada encaminha o pedido para revisão. Recall não substitui as categorias de procedência. Sem oferta adicional ativa. Renajud e fotos dependem de aprovação separada.
- **Onda 7 · Parcial.** Consulta privada ligada ao comparador Reef existente, sujeito às flags comerciais, autorização, versão e ano equivalentes, FIPE e cota. A interface exige cinco ou mais anúncios. A consulta pública continua restrita à identificação. Faltam credencial, esquema real, custo e licença dos anúncios. O fluxo não faz consulta complementar para descobrir a versão.

Os dois `npm run build` e `git diff --check` passaram. Sem testes funcionais, deploy, e-mail, consulta externa ou cobrança nesta etapa.

## Onda 2 — Pagamento e entrega — 2026-12-10

**Decisão atualizada.** O responsável confirmou o uso das informações de produção do Mercado Pago e descartou sandbox e testes. A verificação em aberto para o responsável é o Resend. O Railway confirmou a presença de `EMAIL_PROVIDER`, `EMAIL_FROM`, `RESEND_API_KEY` e `EMAIL_ENABLED`, com os valores protegidos. Conferir domínio verificado no painel do Resend e correspondência com o remetente e a chave cadastrados no backend. Esta atualização não altera variáveis nem aciona pagamentos, worker ou envio. A inspeção anterior do worker segue registrada abaixo.

Parcial. A lista redigida pelo responsável foi registrada no ROADMAP.md de ambos os repositórios. No Railway, a inspeção retornou apenas nomes de variáveis. O backend já tem `MP_CHECKOUT_MODE`, `MP_COLLECTOR_ID`, `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `EMAIL_PROVIDER`, `EMAIL_FROM`, `RESEND_API_KEY`, `REPORT_DELIVERY_SECRET` e `WORKER_TRIGGER_SECRET`. A presença dos nomes não confirma os valores. O catálogo público exibiu `publicCheckout=false` e os dois planos pagos inativos.

1. Mercado Pago em produção por decisão do responsável. O endereço previsto para o webhook usa o caminho `/api/webhooks/mercado-pago` do frontend. O cadastro do webhook não foi verificado nesta inspeção.
2. No Resend, confirmar a autorização do remetente e cadastrar diretamente no Railway a chave e o endereço correspondente em `RESEND_API_KEY` e `EMAIL_FROM`, com `EMAIL_PROVIDER=resend`.
3. Confirmar os segredos independentes de entrega e disparo. O comando privado `npm run worker:trigger` está disponível. O Railway lista frontend, backend e Postgres, sem serviço dedicado ao agendamento. Falta definir o agendador privado, com autorização para eventual recurso adicional. Consulte `docs/worker-operations.md` para a origem interna e a referência ao segredo.

Foram consultados o catálogo público e os metadados do Railway. Nenhum segredo foi lido, nenhuma variável foi alterada e nenhuma chamada a fornecedor, cobrança ou homologação foi realizada nesta atualização.

## Onda 1 — Identificação e impressão do relatório — 2026-12-10

Backend `d8d3506` e frontend `4f17a4d` implantados no Railway com status SUCCESS. A Procedência reaproveita placa, marca, modelo e ano-modelo da consulta vinculada ao pedido. A data usa o início da consulta no fuso de Brasília. A fonte da identificação é registrada para novas consultas e exibida quando disponível. Sem migração de banco.

O botão **Imprimir ou salvar PDF** está no relatório privado, no exemplo em `/demo#relatorio` e no relatório gerado pelo fluxo de demonstração. O diálogo do navegador oferece impressão e salvamento em PDF. A versão impressa mantém os estados das categorias e identifica os dados fictícios da demonstração.

`git diff --check` e `npm run build` passaram nos dois repositórios. Conferido o status dos dois commits no Railway. A validação manual da impressão e do relatório privado ficou pendente, conforme a orientação de seguir sem testes e homologação. Nenhuma consulta externa, cobrança ou envio de e-mail foi executado. A próxima etapa é a onda 2.

## Fluxo navegável com dados simulados — 2026-12-10

Backend `4021a8e` e frontend `62acfa7` implantados no Railway com status SUCCESS. A demonstração em `/demo#fluxo` cobre consulta, escolha de plano, pagamento fictício, caixa de entrada simulada, relatório e recuperação por código. Os códigos de demonstração expiram em 30 minutos e são isolados do fluxo real. A API de simulação não cria pedidos reais nem chama fornecedores.

Builds passaram nos dois repositórios e a página publicada exibiu a nova entrada. O catálogo confirmou a consulta simples ativa e o checkout público e os planos pagos inativos. Não houve suíte de testes, homologação ou consumo de créditos. A instalação atual continua no Railway; os nomes de configuração também podem ser usados em outro host.

## Abertura da consulta simples — 2026-12-10

Por autorização expressa do responsável, a consulta simples passou a aceitar acesso público sem código em `/consulta` e pelo botão da página inicial. Backend `f7864a9` e frontend `9a1fcdf` foram implantados com status SUCCESS. O backend exige `PUBLIC_PLATE_LOOKUP_ENABLED=true` e vincula a abertura à Placadata no modo simples configurado a 10 centavos. A cota acumulada de R$ 10 e seu histórico de consumo continuam em vigor.

A página abre sem campo de código e o catálogo público confirmou a identificação ativa e os planos pagos inativos. O fluxo privado de checkout mantém o código forte. Para pausar somente o acesso público, desabilitar `PUBLIC_PLATE_LOOKUP_ENABLED`. Não houve consulta paga, pagamento ou envio nesta verificação.

## Completo, recall e acompanhamento do pedido — 2026-12-09

Backend `183c8d6` e frontend `e92ab48` publicados no Railway com status SUCCESS. O Completo da Placadata pode apresentar ficha técnica e histórico FIPE quando correspondem à versão identificada no retorno. É necessária configuração de custo própria; retorno sem complemento verificável vai para revisão. O recall CredPro é opcional, exige flag e teto próprios e sua inclusão é registrada no pedido pela migração 012. Renajud e fotos de leilão seguem fora da oferta.

A tela de acompanhamento separa pagamento, geração e entrega por e-mail com dados do próprio pedido. O roteiro comercial em `docs/release-safety.md` lista critérios de custos, preços, privacidade, termos, retenção e operação. Nenhum preço ou flag de venda foi alterado. Os builds passaram; sem testes de integração, homologação ou chamadas aos fornecedores.

## Leitura do relatório — 2026-12-09

Frontend `63652f9` publicado com status SUCCESS no Railway. A demonstração e o relatório privado mostram um resumo por estado de evidência, priorizam os registros encontrados e exibem a fonte quando identificada. A indisponibilidade de uma categoria fica explícita, e a página privada distingue link expirado de falha temporária.

Nesta etapa o responsável solicitou continuidade de desenvolvimento sem testes ou homologação. Nenhum teste local, consulta paga ou pagamento foi executado. A configuração comercial permanece pausada.

## Tarefa 5 — preparação da liberação comercial

Backend `4ff6665` implantado com status SUCCESS no Railway. O comando `npm run release:check -- sandbox|production` verifica a configuração do Procedência e lista apenas os nomes das pendências, sem chamadas externas nem exibição de valores. O roteiro de ativação e pausa foi documentado em `docs/release-safety.md`.

A checagem passou com variáveis sintéticas completas e sinalizou a configuração vazia. Build, typecheck e 31 testes backend passaram. Em produção, a consulta privada respondeu HTTP 200, o catálogo continuou sem ofertas ativas e a chamada sem código retornou HTTP 403. Nenhum pagamento, consulta com crédito ou e-mail foi disparado.

A ativação comercial ainda depende da homologação real do Mercado Pago, Placadata, Resend e worker privado. Conferir custo, cobertura contratada e aprovação de termos antes de habilitar o Procedência. Nenhum plano foi ativado.

## Tarefa 4 — revisão dos planos e preços

A proposta para homologação mantém o Procedência com Placadata por R$ 12,90, condicionado à cobertura, licença e custo comprovados. O Completo segue inativo. R$ 29,90 é referência para uma oferta diferenciada caso se use o pacote CredPro de R$ 19,00 e os detalhes adicionais sejam utilizáveis. O catálogo em produção ainda retorna R$ 24,90 para o Completo, sem disponibilidade. Nenhum preço de produção foi alterado.

A análise de sensibilidade do backend está em `docs/vendor-evaluation.md`. Os cenários de tarifa são hipóteses e não incluem impostos, e-mail, estornos, infraestrutura ou identificações gratuitas que não viram venda. A consulta simples teve débito de R$ 0,10 confirmado pelo responsável. Nenhuma consulta adicional ou compra foi realizada.

## Tarefa 3 — falhas simuladas do Procedência

A validação passou com frontend, backend e PostgreSQL 17 descartável, com as 12 migrações aplicadas e respostas de provedores simuladas. O estorno total revogou o link mesmo após aprovação tardia. O estorno parcial antes da geração e um segundo pagamento distinto impediram a consulta de histórico. A repetição do mesmo evento preservou o pedido. Histórico sem evidências e HTTP 503 do fornecedor foram encaminhados para revisão sem nova chamada. Na falha temporária de envio, a fila retomou a entrega com o mesmo conteúdo e a mesma chave de idempotência sem refazer histórico.

O limite de checkout também bloqueou uma sexta tentativa no mesmo intervalo durante os testes. A janela foi reiniciada apenas no banco descartável para executar o cenário de HTTP 503. Não houve contato com provedores reais, consumo de créditos, mudança em produção ou deploy de runtime.

## Tarefa 2 — validação simulada de ponta a ponta

Os builds passaram e as suítes unitárias tiveram 31 testes aprovados no backend e 8 no frontend. Em processo local com frontend, backend e PostgreSQL temporário, as 12 migrações foram aplicadas. O fluxo confirmou bloqueio sem código, identificação privada, checkout sandbox, webhook assinado, mudança de pendente para pago, geração do relatório, entrega simulada, acesso por token e reenvio sem sessão. A resposta simulada confirmou alienação ativa e manteve sinistro indisponível.

Placadata, Mercado Pago e Resend foram substituídos por respostas de teste. Qualquer destino de rede externo sem resposta simulada era rejeitado. Nenhuma transação real, consulta paga, envio real, mudança de configuração ou ação sobre o banco de produção ocorreu nesta rodada. A integração real segue pendente de configuração da conta sandbox, webhook, Resend e execução privada do worker com autorização do responsável.

## Publicação das integrações preparadas — 2026-12-09

As branches de desenvolvimento foram publicadas por autorização do responsável. Railway confirmou status SUCCESS para backend `b0713a4` e frontend `565c1fc`, com checkout privado de procedência, worker e opção CredPro disponíveis no código. A Placadata continua responsável pelo piloto de identificação. A CredPro e os planos pagos seguem sem ativação comercial.

Builds passaram nos dois repositórios. Em produção, a consulta privada respondeu HTTP 200, o catálogo público ficou sem ofertas ativas e uma solicitação sem código recebeu HTTP 403 antes da consulta. Nenhum crédito foi consumido. A homologação de cobrança, processamento e entrega permanece para a rodada conjunta.

O responsável autorizou o fluxo contínuo de commits e deploys deste projeto. Essa autorização não ativa serviços pagos nem autoriza usar os créditos da consulta privada em seu lugar.

## CredPro como fornecedor opcional — 2026-12-09

Backend `4208a8c` adiciona `VEHICLE_PROVIDER=credpro` para identificação pela placa e uma referência FIPE sem mês de competência. Exige código de acesso do responsável, `CREDPRO_API_KEY` e `CREDPRO_VEHICLE_LOOKUP_COST_CENTS` de pelo menos 12 centavos. Histórico pode ser escolhido separadamente por `HISTORY_PROVIDER=credpro`, com teto de custo por plano. O adaptador usa as estruturas documentadas de leilão, indício de sinistro, roubo/furto e gravame. Não troca de fornecedor automaticamente. As chaves de demonstração da CredPro não habilitam consultas reais nesses fluxos.

Frontend `0536c57` mostra a referência FIPE quando recebida e lista os planos pagos disponibilizados pelo catálogo privado. A Placadata segue como padrão. A checagem de tipos passou nos dois repositórios. Foram preparadas regressões offline; a execução da suíte e a homologação foram reservadas para a rodada conjunta. Nenhuma ativação, chamada comercial ou publicação foi feita.

## Preparação para homologação conjunta do Procedência — 2026-12-09

O backend `6d0e233` protege a criação do checkout com o código de acesso do responsável, separa os links de sandbox e produção e sinaliza revisão quando o relatório inteiro fica indisponível. Inclui o comando de disparo privado do worker, que ainda precisa ser agendado. O frontend `b78ddf9` conecta um resultado da consulta privada ao Procedência com preço do catálogo, e-mail de entrega e retorno do pagamento. A Placadata será o fornecedor do primeiro teste e o plano Completo continua indisponível com esse adaptador.

Typecheck passou nos dois repositórios e a sintaxe do comando do worker foi conferida. Foram preparados testes unitários do seletor de checkout. A execução da nova suíte e a homologação funcional foram reservadas para a rodada conjunta. Nenhuma consulta, pagamento, envio, implantação ou mudança de infraestrutura foi feita.

A rodada conjunta ainda exige ambiente isolado, credenciais de sandbox, coletor e webhook do Mercado Pago, entrega Resend, preço e cobertura da Placadata e autorização do responsável para uma consulta de histórico. O roteiro está em `docs/release-safety.md` no backend.

## Interface do piloto simplificado — 2026-12-09

Frontend `8360772` implantado com status SUCCESS no Railway. A página inicial tem visual automotivo e acesso direto à demonstração. A consulta privada mostra a identificação da placa com marca, modelo e ano, informa o escopo do piloto e preserva a chave da mesma placa enquanto a página fica aberta.

Build, typecheck e oito testes unitários passaram. O fluxo foi conferido localmente no Chromium em 320, 375 e 1440 px com respostas simuladas. A nova página inicial, a demonstração e a consulta privada responderam em produção. A submissão sem código retornou HTTP 403. Nenhuma chamada à Placadata foi feita durante a validação.

## Consulta privada de validação — 2026-12-09

A rota `/consulta-privada` recebe um código de acesso enviado no cabeçalho Authorization. O backend verifica esse código antes de reservar orçamento ou chamar a Placadata. A página inicial pública oferece a demonstração. O Railway mantém desativada a flag antiga `VEHICLE_LOOKUP_ENABLED`; a versão privada usa `OWNER_LOOKUP_ENABLED`.

| Repositório | Commit fixado no Railway |
|---|---|
| Backend | `a20c808` |
| Frontend | `55d3897` |

O custo informado foi de R$ 0,10 por consulta de placa, R$ 0,50 por ficha técnica e R$ 0,35 pelo histórico FIPE. A reserva configurada é de 95 centavos por consulta, dentro da cota acumulada de 1000 centavos. Não alteramos essa cota. Não houve chamada à Placadata nesta validação.

O responsável cadastra dois valores independentes com `openssl rand -hex 32` em `placa-car-service` → Variables. `OWNER_LOOKUP_TOKEN` é o código usado na tela privada e `REQUEST_GUARD_SECRET` fica apenas no Railway. Ambos foram criados com valores provisórios que bloqueiam o uso. Após aplicar as variáveis, o responsável pode testar uma placa real. Nenhum valor real foi lido ou adicionado nesta etapa.

Build e typecheck passaram nos dois repositórios. Passaram 21 testes offline no backend e 8 no frontend.

Em produção, a página privada respondeu HTTP 200 com noindex. A API respondeu HTTP 403 para ausência de token e token sintético inválido. O catálogo público manteve a consulta inativa.

## Preparação da próxima liberação — 2026-12-09

Trabalho integrado nas branches locais, sem novo deploy. A versão inicial do Railway segue nos commits de runtime do release registrado abaixo.

| Repositório | Commit | Alteração |
|---|---|---|
| Backend | `3e014c7` | Consulta gratuita e catálogo compartilham a condição de disponibilidade |
| Backend | `1d7d76f` | Recuperação de leases em lotes e limite de quatro minutos para o CredPro |
| Backend | `98bb4f8` | Checkout valida configuração de entrega, compatibilidade do plano, preço e custo de histórico |
| Frontend | `d40dfd1` | Estados de consulta e compra indisponíveis, com acesso à demonstração |

Build, typecheck e testes offline passaram em ambos os repositórios, com 20 testes no backend e 8 no frontend. Cinco cenários de interface também passaram no Chromium com respostas locais simuladas. O SQL novo de recuperação de leases foi revisado estaticamente. Os contratos dos fornecedores, agendamento privado e homologação de pagamento continuam pendentes.

O Railway confirmou os nomes `MP_ACCESS_TOKEN` e `MP_WEBHOOK_SECRET` no backend, sem leitura dos valores. `MP_COLLECTOR_ID` não apareceu na configuração inspecionada. A próxima homologação precisa confirmar a conta e o ambiente do Mercado Pago, a assinatura do webhook e o fluxo de entrega. O adaptador atual usa `init_point` e não seleciona um modo sandbox explícito. A consulta real também depende de autorização comercial do fornecedor de identificação, licença e custo máximo comprovado.

## Release inicial no Railway — 2026-12-09

O deploy foi autorizado para os serviços existentes. O Railway está fixado nos commits de runtime abaixo, nas branches de desenvolvimento. O deploy preserva o domínio existente do frontend e a rede privada do backend.

| Serviço | Commit de runtime | Resultado Railway |
|---|---|---|
| Backend | `ad2f6c9` | SUCCESS |
| Frontend | `fff2a3c` | SUCCESS |

- `ad2f6c9` exige que os arquivos SQL da revisão constem em `schema_migrations` antes de o backend responder pronto. As 11 migrações foram executadas em PostgreSQL 17 isolado e a segunda execução não reaplicou nenhuma. O pre-deploy do backend no Railway usa `npm run migrate`.
- `ee5c798` deixa a prontidão do frontend independente do backend e valida a origem canônica das requisições. `fff2a3c` publica uma demonstração estática identificada como fictícia, com navegação por teclado e mensagens de falha em português.
- Builds e checagens TypeScript passaram. `npm test` passou com 15 testes no backend e 5 no frontend. O Chromium foi usado localmente para revisar cinco páginas em 1440 e 375 px e os estados de navegação e foco em 320 px com respostas interceptadas.
- A consulta de placa real continua indisponível. O preço gratuito para o usuário depende de um fornecedor de identificação autenticado, custo aprovado e saldo na cota inicial. A demonstração depende apenas do frontend. Pagamentos, chamadas comerciais, credenciais e indexação não foram ativados.
- O domínio existente respondeu HTTP 200 em `/`, `/demo`, `/api/ready` e `/robots.txt`. A demonstração identifica os dados fictícios e mantém `noindex`.

## Etapa offline anterior

A etapa offline foi integrada localmente em `feature/offline-safety` (base `41752e4`) e `feature/offline-mvp` (base `4cc9ed0`). Os commits abaixo foram integrados antes do release.

| Repositório | Commit | Alteração |
|---|---|---|
| Service | `cb9b9ce` | Reserva de custo por job, verificações de pagamento e lease, retenção no mesmo lote e lockfile |
| Service | `9386194` | Associação da consulta à sessão, repetição consistente e evidência FIPE/mercado |
| Service | `ae10ca0` | Recuperação sem sessão preserva link original, com reenvio limitado e idempotente |
| Service | `db6d2c0`, `a3e3228` | Estornos e duplicidade em revisão, bloqueio de trabalhos pendentes e regra compartilhada para checkout e catálogo |
| Service | `bf46dae` | E-mail de relatório inclui o ID do pedido e instruções de recuperação |
| Service | `226f6d2` | Validação de preço e filtragem de evidências CredPro/Placadata |
| Frontend | `1ecdbec`, `4130aca` | Limites em bytes nas rotas do BFF, bloqueio de redirecionamentos e regressões offline |
| Frontend | `f0ace36` | Design system Tailwind/Radix, fluxos comerciais e privados em português, gate de indexação e lockfile |
| Frontend | `f152370` | Teste reproduzível da regra de indexação e comando npm de testes offline |

O Personal MVP foi consultado em modo de leitura como referência de componentes, CSS global, organização e SEO. A interface usa identidade própria do Placa Car.

## Validação executada

- Service em `226f6d2` e frontend em `f152370`. `npm run typecheck`, `NEXT_TELEMETRY_DISABLED=1 npm run build` e `git diff --check` passaram nos dois repositórios com Node 24.22.3 e Next 16.5.1.
- `npm test` passou com 15 testes no service e 3 no frontend. Os transportes de testes de histórico são falsos. A comparação do contrato de checkout `id/url` foi estática.
- As migrações 008, 009 e 010 foram revistas no código. A execução em PostgreSQL, os testes integrados, a conferência visual e a validação em navegador permanecem pendentes.

## Retomada

1. Confirmar contratos e amostras sanitizadas de Placadata, Reef e CredPro, incluindo equivalência da versão exata, itens de cada plano, significado de ausência, preços e licenças. Atualmente o Placadata recusa o plano Completo e o CredPro só interpreta evidência dos itens requisitados. A cota inicial de consulta grátis inclui a comparação de anúncios.
2. Com autorização, validar as migrações e as transações em PostgreSQL isolado, a assinatura/ordenação de eventos do Mercado Pago, a janela de idempotência do Resend, a interface em dispositivos reais e o fluxo privado. Pedidos em revisão ficam sem relatório acessível. Reservas de histórico com resultado ambíguo exigem revisão manual.
3. Revisar margem, termos, privacidade, retenção de pedidos/backups e atendimento a titulares. Agendamento, configuração comercial, domínios, indexação, credenciais e lançamento dependem de autorização. Manter os gates comerciais desligados até aprovação.

## Fechamento comercial — 2026-12-14

O novo catálogo apresenta Gratuito (R$ 0,00) e Completo (R$ 12,90 inicial). O Completo conserva o SKU `provenance` e separa a apresentação dos pedidos novos da dos pedidos legados. A prévia usa apenas a identificação básica. Nenhuma chamada tarifada, compra ou recarga foi feita nesta etapa.

A disponibilidade depende de configurações verificadas. Consultar [UX_REDESIGN.md](UX_REDESIGN.md) para ordem de ativação e rollback. Usar `release/commercial-v1` nos dois serviços Railway, com a migração aditiva do backend antes do uso das novas rotas. Preservar autenticação, webhook, geração de pedidos já pagos e leitura legada ao pausar novas vendas.

Validação em 2026-12-14: build, typecheck, 8 testes unitários e auditoria de dependências de produção passaram. A navegação automatizada a 360 e 1440 pixels usou fixtures locais para catálogo indisponível, prévia, oferta, OTP, checkout e relatório imprimível. O serviço Railway recebeu a configuração do cabeçalho de origem do ingresso para aplicar no próximo deploy.

Publicação de 2026-12-14 verificada no Railway em `release/commercial-v1`. Backend `0ef9faa` com migração 021 e frontend `54c7e64`, ambos em sucesso. `/api/ready` respondeu pronto e `/minhas-consultas` respondeu HTTP 200. O catálogo apresentou Gratuito (R$ 0,00) e Completo (R$ 12,90), ambos pausados. A configuração retornou autenticação por e-mail ativa. Próximo marco: comprovar licença, saldo, condições dos endpoints e completar configuração Turnstile/BFF antes de liberar. Para rollback, os deploys anteriores usam `cb6f95b` e `938302c`; conferir também as flags, pois reverter código não restaura os valores do ambiente.

### Plano consolidado — primeiro incremento
Teto mensal de R$ 30,00 aprovado no plano. Capabilities informa a disponibilidade da prévia; Técnico e Completo permanecem indisponíveis neste incremento. O BFF verifica a disponibilidade efetiva da prévia e mantém os dois novos relatórios indisponíveis. Build e 8 testes offline passaram. Nenhuma chamada tarifada ou recarga foi realizada.

### Catálogo consolidado

A home e a antiga rota pública de consulta convergem para Gratuito, Técnico e Completo. O BFF verifica a disponibilidade de prévia e Turnstile antes de mostrar o formulário. Após identificação, as categorias bloqueadas levam ao plano correspondente. Os preços pagos provisórios ficam ocultos. O histórico e a recuperação de pedidos anteriores continuam acessíveis. Analytics requer consentimento e fica desligado sem configuração privada.

Validação do incremento consolidado: build e oito testes unitários passaram. A vitrine V2 inclui os três planos e recupera a jornada anterior quando o backend confirma rollback de flag. As compras novas continuam fechadas. Nenhuma chamada tarifada foi feita.

Deploy verificado no Railway em `release/commercial-v1`, backend `ff0ae5c` e frontend `1f09b80`. Migrações 023 a 027 aplicadas. Readiness ok, catálogo consolidado com três planos indisponíveis e Minhas Consultas respondeu HTTP 200. A validação usou GETs e dados sintéticos.

### Minhas Consultas por e-mail

O acesso a pedidos avulsos agora exige sessão do e-mail verificado. Foram retirados o formulário de código antigo, a operação de recuperação correspondente e o acesso baseado só no navegador. Novos pedidos avulsos exigem e-mail verificado. Pedidos antigos sem vínculo com e-mail não são atribuídos automaticamente e os registros existentes foram preservados.

Minhas Consultas reconhece o SKU Técnico e apresenta o relatório e PDF após aprovação de acesso por e-mail. A liberação do checkout continua dependente da validação comercial.

O checkout Técnico está integrado à home quando a capability, o preço e a sessão por e-mail forem válidos. Preserva a placa e o recibo da identificação, revalida o preço antes de mostrar o link de pagamento e permanece indisponível enquanto o backend impedir vendas.

Validação da finalização operacional: build e oito testes offline aprovados. As ofertas seguem sujeitas aos controles comerciais. Sem pagamento real, recarga ou consulta tarifada.

Publicação no Railway verificada em `release/commercial-v1`, backend `fecda74` e frontend `8da78ff`. Migrações 028–031 aplicadas, readiness pronto, Minhas Consultas HTTP 200, autenticação por e-mail habilitada e três ofertas pausadas. O lote CredPro ficou disponível para sessão avulsa, sem execução no pré-deploy.

### Revisão de segurança

Modelo de ameaças, correções e limitações em `SECURITY.md`. Validados builds e testes offline em ambos os serviços. PostgreSQL descartável foi usado para migração 032, concorrência, autorização por e-mail e reservas com fornecedores simulados. Nenhuma compra, consulta tarifada ou carga contra produção foi executada.

### Segunda rodada de hardening

CSP com nonce testada em HTTP local. Circuit breaker e limites da fila paga implementados nos caminhos descritos em `SECURITY.md`. PostgreSQL 17 descartável validou migração 033, concorrência, OTP, isolamento de pedidos, orçamento e circuito por fornecedor. Gitleaks e auditoria npm sem achados nos escopos executados. Backup sintético restaurado. A liberação do Gratuito ainda exige desafio Turnstile e consulta real dentro do orçamento autorizado. A administração do PostHog fica com o responsável.

### Remodelação da prévia e conversão

A prévia gratuita apresenta placa, marca, modelo e ano-modelo. As linhas bloqueadas indicam o plano correspondente e levam à oferta na mesma página, sem consultar fornecedores. Não há ativos autorizados no contrato público para mostrar imagens ou logos. O checkout usa o preço oficial e mantém os controles de disponibilidade existentes.

A instrumentação acrescenta `field` e `cta_source` aos eventos existentes. Os eventos server-side `checkout_started` e `payment_approved` podem conter `first_cta_field` e `last_cta_field` quando há consentimento. O mesmo pedido conserva uma única atribuição para comparar primeiro e último clique sem duplicar a receita. Aplicar a migration 036 antes de publicar o frontend. Para rollback, reverter os serviços e conservar a coluna aditiva.

Validação local: 8 testes do frontend e Chromium com mocks a 360 px e 1280 px. A simulação verificou foco no plano, checkout pausado, preço do catálogo e preservação da placa, sem repetir a consulta.

#### Layout em duas colunas — 2026-12-17

Implementado em `VehicleReportPreview`. Cada categoria usa duas colunas a partir de 768 px e uma coluna nas telas menores. Oito testes unitários, build e typecheck aprovados. Chromium com mocks confirmou uma coluna a 360 px e duas a 1280 px.

#### Identidade automotiva — 2026-12-17

Implementado no frontend de `release/commercial-v1`. A vitrine combina azul-marinho, grafite, verde-petróleo e fotografia automotiva original em WebP. O formulário existente foi incorporado à hero. Resultado, comparação dos planos, Como funciona, Minhas consultas, checkout e rodapé seguem os mesmos tokens e componentes. O resultado usa um ícone automotivo neutro enquanto o contrato público não oferece fotos por versão ou logos autorizados.

Validação local com testes unitários, build, typecheck e Chromium com dados simulados em desktop e mobile. A publicação visual independe da liberação comercial da consulta e dos planos.

#### Motion design — 2026-12-17

Implementado com CSS nativo em `app/motion.css`, sem dependências novas. Entrada da hero, scanner associado à requisição, entrada dos dados e dos atributos, realce dos planos e microinterações respeitam movimento reduzido. Animações de rolagem e FAQ usam melhoria progressiva conforme o suporte do navegador. Validação local com oito testes unitários, build, typecheck e Chromium com dados simulados em 1440 px e 390 px.

#### Destaque do botão de desbloqueio — 2026-12-17

Implementado com o botão primário do design system, seta e largura total no celular. Validação com oito testes unitários, build, typecheck e Chromium com dados simulados a 390 px e 1440 px.

### SEO de lançamento — 2026-12-17
Branch `feature/seo-launch-20261217`, derivada da revisão comercial `6b8751b`. Metadados por página, canonical, compartilhamento social, WebSite JSON-LD, allowlist de sitemap, noindex e guia editorial de compra de usados implementados. Validação: dois testes unitários de indexação passaram e sintaxe de next.config.mjs verificada. Sem clone, build integral ou tráfego ao ambiente de produção. Não houve deploy, alteração de flags ou ativação de indexação. Próximos passos e critérios de liberação em `docs/SEO.md`.

### Operação comercial — 2026-12-17
Incremento na branch feature/operations-launch-20261217. Painel agregado e privado por flag, BFF e e-mail verificado autorizado; comparação, auxílio, exemplo, feedback consentido e e-mails HTML. A branch frontend parte da feature SEO para conservar aquela entrega. Ver docs/OPERATIONS.md. Testes offline isolados de autorização, escape de HTML e sanitização de feedback; sem execução de banco, build integral, integração ou deploy nesta sessão. Não houve tráfego de fornecedores, pagamentos, e-mails ou alteração de configuração real.

### Preparação de integração — 2026-12-17
Branches de operação comercial comparadas com release/commercial-v1, sem divergência na base no momento da conferência. Configuração administrativa e contato de atendimento provisionados no Railway sem redeploy; a feature administrativa permanece desativada. Não registrar o endereço administrativo nem valores de segredos neste arquivo.
Revisão adicional: tipagem estrita do escape HTML, limitação do painel após autorização, revogação local de analytics mesmo em caso de falha remota, DNT e classificação de referência interna. Sete testes unitários isolados aprovados nos dois repositórios (SEO, autorização, escape e sanitização). Build completo, SQL em PostgreSQL descartável e testes de integração não executados. Não há resultados de CI disponíveis nas branches verificadas; não confundir ausência de checks com aprovação.
Sequência: typecheck, build e testes offline em ambos, validar SQL agregado e isolamento administrativo em ambiente local descartável; integrar backend antes do frontend; manter flags administrativas e comerciais desligadas até aceite; somente depois configurar indexação com o domínio definitivo e Search Console. Validar CredPro exclusivamente em sandbox com a chave existente, confirmando ambiente e preço/cobertura antes de autorizar vendas; não repetir solicitações tarifadas. Precificação depende da aprovação do responsável e custo real. Termos e privacidade dependem de identificação jurídica e revisão de retenção. Atendimento público deve ter recebimento confirmado pelo responsável. Sem pagamentos, envios, consultas tarifadas ou alteração de domínio neste incremento.

### Incremento de implementação — 2026-12-18
Painel de administração exibe triagem por pagamento, entrega, cobrança, componente de relatório, relatório existente e investigação manual (6073803). Backend 417cfeb disponibiliza os totais; se ausentes, mostra indisponibilidade do detalhamento. Mantidos autorização, flag, ausência de PII e acesso somente leitura. Sem testes, build, merge, deploy ou tráfego real nesta rodada. Validação posterior pelo responsável. O Histórico permanece comercialmente fechado até completar checkout e processamento.

### Histórico do Veículo — 2026-12-18
Integração frontend na branch feature/operations-launch-20261217 (d20deb, 0a8e53d, d3732a3, 9c855b3). Reutiliza formulário de checkout com SKU técnico ou full, preços e flags do backend, OTP, receipt e confirmação Mercado Pago. Relatório full projeta provenance e exibe categoria encontrada, sem registro na fonte ou indisponível; mantém dados técnicos e PDF via impressão. Backend precisa da migration 038 e das configurações comerciais reais antes de disponibilizar oferta. Não houve testes, builds, publicação ou tráfego; preço do Histórico não foi aprovado nesta sessão.

### Consolidação de release — 2026-12-18
Integração autorizada do frontend de operações e Histórico em release/commercial-v1. Backend consolidado no commit 63b3883 com migração 038 (037 preservada para o Raio-X). O Raio-X usa preço e disponibilidade do backend; Histórico segue fechado por configuração e produto inativo. Nenhuma configuração comercial alterada ou consulta tarifada. Validação funcional posterior pelo responsável.

### Ativação de SEO — 2026-12-18
Responsável optou pelo subdomínio Railway existente, sem novo domínio ou infraestrutura. Verificação Search Console por arquivo HTML público permanente. Configurar PUBLIC_INDEXING_ENABLED=true e APP_BASE_URL com a mesma origem HTTPS pública já usada pela proteção de origem. Apenas home e guia de usados integram o sitemap; áreas privadas permanecem com noindex e autenticação. Próximas ações: confirmar propriedade e enviar sitemap no Search Console; monitorar indexação. Nenhuma consulta veicular, compra ou alteração de flags comerciais.
