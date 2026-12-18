# Roadmap — 2026-12-09

Release inicial implantado no Railway em 2026-12-09, com demonstração usada enquanto a consulta real estiver indisponível. Os estados distinguem implementação de validação. Os commits e comandos executados constam no HANDOFF.md.

## Remodelação da jornada

| Item | Status | Ação necessária |
|---|---|---|
| Página de consulta, categorias bloqueadas e planos | Implementado | Validada com respostas simuladas a 375 e 1440 px. Capturar feedback quando V1 for autorizada. |
| Identificação por API Placas | Parcial | Adaptador e contrato implementados. Confirmar tarifa, cobrança em falhas, licença e cache no contrato da conta. |
| Turnstile e limites | Parcial | Código e testes offline concluídos. Configurar widget e origem confiável, sem credenciais compartilhadas com o Personal SaaS. |
| Reserva independente da prévia | Implementado | Aprovar limites diários e mensais e manter a prévia desligada até então. |
| Checkout V1, OTP e Minhas Consultas | Parcial | Confirmar remetente Resend e cobertura/custo/licença do Procedência antes da abertura. Pedidos antigos seguem acessíveis. |
| Métricas internas | Implementado | Configurar acesso privado se for usado no acompanhamento. |
| Deploy de código | Implementado | Railway segue `release/commercial-v1`. Backend `cb6f95b` e frontend `128ae14`. |
| Liberação comercial | Pendente | Seguir checklist em [UX_REDESIGN.md](UX_REDESIGN.md). As flags da V1 estão desligadas. |

## Ondas de entrega

| Onda | Execução | Critério de conclusão |
|---|---|---|
| 1. Fechar o relatório · Implementado | Identificar o veículo com os dados salvos e oferecer impressão e PDF no relatório privado e na demonstração. | Identificação e estados de cobertura preservados na impressão, sem nova consulta à Placadata. |
| 2. Configurar pagamento e entrega · Parcial | Usar o Mercado Pago em produção conforme decisão do responsável. Conferir remetente e configuração do Resend. O disparo privado do worker consta no handoff. | Pagamento, entrega e worker configurados no Railway existente, com checkout público fechado. |
| 3. Fechar as regras do Procedência · Parcial | Confirmar cobertura, licença e teto da Placadata. Conferir tarifa e margem de R$ 12,90. Aprovar termos, privacidade, cancelamento, suporte e retenção. | Oferta aprovada com preço, dados entregues, política de indisponibilidade e regras de atendimento. |
| 4. Liberar somente o Procedência · Adiado | Quando autorizada a validação, acompanhar o primeiro pedido autorizado em produção, incluindo webhook, relatório, entrega e recuperação. Após aprovação, liberar apenas Procedência e preparar pausa de vendas. | Fluxo confirmado de ponta a ponta e abertura autorizada. |
| 5. Fechar o Completo · Parcial | Definir diferenciais, validar ficha técnica e FIPE da versão correta ou detalhes adicionais licenciados. Confirmar fornecedor, custo e preço, com R$ 29,90 como referência. | Complementos verificáveis ou revisão quando faltarem dados. Ativação somente com aprovação. |
| 6. Entregar os adicionais, um por vez · Parcial | Começar pelo recall CredPro. Avaliar Renajud e fotos de leilão separadamente. Fechar custo, licença, preço e autorização do comprador por adicional. | Cada adicional tem oferta, consulta e apresentação completas, com custo aprovado e sem cobrança automática. |
| 7. Liberar comparação de preços anunciados · Parcial | Configurar Reef API, confirmar custo e licença dos anúncios da Webmotors e garantir equivalência de versão e ano. | Mediana, faixa e diferença para a FIPE com cinco anúncios comparáveis e distintos. Com amostra insuficiente, exibir indisponibilidade. |

## Consulta avulsa sem e-mail

O produto público usa o fluxo real. As rotas de demonstração e simulação foram removidas.

| Item | Status | Ação restante |
|---|---|---|
| Design mobile e desktop do protótipo | Implementado | Identidade visual aplicada à página inicial, pedido, histórico e resultado. Conferência visual manual pendente. |
| Prévia navegável da consulta avulsa | Implementado | Disponível em `/demo/consulta` com dados fictícios. |
| Pedido sem conta, acompanhamento e histórico por navegador | Implementado | Conferir no fluxo publicado antes da liberação comercial. Prazo de 30 dias contado da criação do pedido. |
| Recuperação por código | Implementado | Código exibido antes do pagamento. Abre somente o pedido correspondente e não vincula o navegador. Sem recuperação manual nesta versão. |
| Básica de R$ 1,90, descontos e upgrade | Implementado | Definir teto diário e ativar o produto e o checkout com autorização. Preço gravado no pedido a partir de `products.price_cents`. |
| Execução paga e entrega na tela | Parcial | Worker processa a fila sem Resend. Falta confirmar disparo privado, webhook real e configuração de produção antes da abertura. |

## Backlog geral

| Item | Status | Ação necessária |
|---|---|---|
| 1 Vehicle adapters | Parcial | Placadata simples validada pelo responsável. CredPro opcional para identificação/FIPE e histórico implementada, com homologação conjunta pendente. |
| 2 Lookup endpoints | Implementado | Consulta simples pública autorizada, com Placadata e cota acumulada. Checkout continua restrito. |
| 3 FIPE/technical/market | Parcial | Cota acumulada compartilhada no código, FIPE sem referência conflitante e anúncios deduplicados. Confirmar equivalência de versões e validar transações. |
| 4 Partial refunds | Implementado | Estornos e duplicidade suspendem elegibilidade e trabalhos pendentes. Classificação testada offline. Migração 010 e transições em banco por validar. |
| 5 Commercial frontend | Implementado | Fluxo simulado navegável publicado. Checkout real continua sujeito às flags de liberação e à configuração dos provedores. |
| 6 Report recovery | Implementado | Reenvio pelo e-mail do pedido sem sessão, resposta genérica e preservação do link original. Migração 009 por validar. |
| 7 Async executor | Parcial | Disparo privado do worker preparado e evidência totalmente indisponível encaminhada à revisão. Agendamento e homologação pendentes. |
| 8 Email recovery | Implementado | Fila de e-mail usa chave estável por envio, até quatro tentativas em uma hora. Confirmar janela de idempotência do provedor. |
| 9 UI | Implementado | Relatório exibe detalhes verificáveis e recall opcional. Acompanhamento separa pagamento, geração e envio. |
| 10 SEO | Implementado | Layout, robots e sitemap usam a mesma regra. Demonstração e páginas privadas ficam fora da indexação. Liberação depende de autorização. |
| 11 Security | Parcial | Limites em bytes no BFF, bloqueio de redirecionamentos e revisão dos gates. Validar ingressos confiáveis, configuração e fluxos integrados. |
| 12 Idempotency/concurrency/cost | Parcial | Reserva única por job e proteção contra repetição implementadas. Concorrência em banco e conciliação em ambiente autorizado por validar. |
| 13 LGPD | Parcial | Retenção remove o mesmo lote de relatórios e dados de entrega. Aprovar regras para pedidos, consultas vinculadas, backups e direitos dos titulares. |
| 14 Build/typecheck | Implementado | Build e TypeScript passaram nos dois repositórios com Node 24 e lockfiles npm. |
| 15 Unit tests | Parcial | 20 testes offline no backend e 8 no frontend na revisão local desta etapa. Fluxo comercial completo segue adiado. |
| 16 Integration tests | Adiado | Rodada conjunta em ambiente isolado após configuração de sandbox, histórico, webhook e entrega. |
| 17 E2E tests | Parcial | Fluxo e falhas de Procedência passaram em PostgreSQL local com provedores simulados. Homologação dos provedores reais pendente. |
| 18 Vendors/contracts | Bloqueado | Aguardar contratos ou amostras aprovadas, preços, cobertura, semântica dos campos e direitos de uso. |
| 19 Vehicle credentials | Parcial | Chave Placadata cadastrada pelo responsável. Custo de 95 centavos configurado. Nenhuma chamada real nesta etapa. |
| 20 MP placeholders | Parcial | Nomes MP_ACCESS_TOKEN e MP_WEBHOOK_SECRET presentes no Railway. Valores e ambiente da conta seguem sem validação. |
| 21 MP collector ID | Bloqueado | Variável presente. O responsável informou uso das configurações de produção. |
| 22 Resend | Parcial | Variáveis presentes. Confirmar remetente autorizado e configuração no painel. |
| 23 Security env | Bloqueado | Responsável deve substituir os valores provisórios de OWNER_LOOKUP_TOKEN e REQUEST_GUARD_SECRET no backend. |
| 24 Terms/privacy | Parcial | Minutas existentes aguardam revisão do responsável, canal de titular e política final de retenção. |
| 25 Margin | Parcial | Regras por plano e adicionais registradas. Aguardar custos, cobertura, condições contratuais e taxas reais. |
| 26 Branch consolidation | Parcial | Railway segue as branches de desenvolvimento, sem commit fixado. Consolidação de release segue pendente. |
| 27 Deploy | Implementado | Deploy automático por push nas duas branches de desenvolvimento. Histórico no HANDOFF.md. |
| 28 Public domain | Adiado | O frontend usa o domínio Railway existente. O backend permanece privado. Domínio personalizado é uma etapa separada. |
| 29 Live enablement | Bloqueado | Pré-check e roteiro de liberação publicados. Falta homologação real dos provedores, worker e autorização comercial. |
| 30 Production validation | Parcial | HTTP 200 na página privada e HTTP 403 sem acesso válido em produção. Consulta real aguarda o responsável. |

## Fechamento da versão comercial

| Entrega | Status | Próximo marco |
|---|---|---|
| Catálogo Gratuito e Completo | Implementado em código | Publicar e verificar catálogo efetivo e controles de disponibilidade. |
| Prévia Placadata e alternativa API Placas | Parcial | Confirmar exibição comercial, saldo operacional conciliado, limite mensal e configuração Turnstile/BFF. |
| Relatório Completo de R$ 12,90 | Parcial | Confirmar cobertura e licença da Placadata, tarifa combinada e saldo para entrega. Ativar a oferta somente após essas verificações. |
| Histórico e autenticação | Implementado | Preservar OTP e acesso aos pedidos existentes no corte. |
| Cache de prévias | Bloqueado | Exigir autorização de armazenamento e reutilização do fornecedor. |

Publicação verificada em 2026-12-14 com backend `0ef9faa` e frontend `54c7e64`. Catálogo novo publicado, Gratuito e Completo pausados pelos pré-requisitos registrados acima. Histórico por e-mail continua liberado.

- Plano consolidado, incremento inicial implementado. Capabilities público, limite mensal de R$ 30,00 e tratamento conservador de HTTP 402. Pendentes: CredPro sandbox, persistência e cache licenciados, novo catálogo de três planos e observabilidade PostHog.

## Catálogo consolidado

| Entrega | Estado | Próxima dependência |
|---|---|---|
| Gratuito, Técnico e Completo | Implementado para publicação controlada | Liberar somente após verificações de origem, saldo, licença e preço. Os pedidos anteriores mantêm os SKUs existentes. |
| Discovery CredPro | Preparado e validado offline | Configurar chave privada de teste e validar fixtures do fornecedor. A operação live segue desligada. |
| Persistência e cache por licença | Preparado | Confirmar aprovação de armazenamento, reutilização e TTL por categoria. |
| Cotas e saldo | Implementado para a prévia | Conciliar saldo real e custo confirmado para reservar duas operações pagas. |
| Observabilidade | Preparada | Configurar projeto PostHog e aprovar envio, dashboards e alertas. |

- Minhas Consultas usa exclusivamente o e-mail verificado para pedidos avulsos. A entrada de código antigo foi removida. Pedidos sem vínculo com e-mail não aparecem no novo histórico.

- Checkout Técnico conectado à vitrine, condicionado à capability e à confirmação de e-mail. Testes offline e publicação com vendas pausadas.

- Hardening de payload, OTP, webhook, concorrência de prévia e cabeçalhos verificado offline. Permanecem pendentes WAF e testes de borda, revisão dos papéis PostgreSQL e restauração, CSP de scripts e observabilidade remota. Ver `SECURITY.md`.

- Segunda rodada implementada e testada offline. Pendentes de verificação operacional: Turnstile no domínio real, configuração de borda e papéis e backups no PostgreSQL de produção. As validações dos fornecedores aguardam sessão avulsa autorizada.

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
| Item | Status | Ação restante |
|---|---|---|
| Metadados, canonical, Open Graph, Twitter, WebSite JSON-LD | Implementado | Validar HTML e CSP após integração da feature. |
| Sitemap com allowlist e noindex privado | Implementado | Conferir metadados e cabeçalhos em produção antes da liberação. |
| Guia editorial de compra de usados | Implementado | Revisar conteúdo e ampliar com pesquisa de palavras-chave. |
| Domínio definitivo e Search Console | Pendente | Definir domínio, verificar propriedade, enviar sitemap e aprovar indexação. |
| Core Web Vitals | Pendente | Medir performance real após integração. |

Ver `docs/SEO.md`. Indexação não ativada neste incremento.

### Operação comercial — 2026-12-17
| Item | Status | Ação restante |
|---|---|---|
| Painel administrativo agregado | Implementado | Validar autenticação, SQL, integração e ativar flag com segredo exclusivo |
| Sinais operacionais e custos | Parcial | Conciliação de taxas, testes de alertas e decisão sobre notificações push |
| Recuperação de pedidos | Parcial | Worker existente preservado; reprocessamento manual requer prova de cobrança e auditoria |
| Atendimento, exemplo, comparação e feedback | Implementado | Configurar contato, validar frontend e eventos com consentimento |
| E-mail transacional HTML | Implementado | Testar transporte simulado e revisar entrega |
| Termos e privacidade | Pendente | Identidade e revisão ao operador |

Ver docs/OPERATIONS.md. Sem publicação ou liberação comercial.

### Incremento de implementação — 2026-12-18
- Implementado: triagem agregada, somente leitura, de jobs em revisão no painel administrativo, com indicação de ação por motivo e compatibilidade com backend anterior. Validação adiada para etapa separada.
- Pendente: interface do checkout Histórico após integração do backend; recuperação administrativa com escrita não foi implementada.

### Histórico do Veículo — 2026-12-18
Implementado: oferta dinâmica do Histórico conforme capabilities, preço obtido do backend, checkout por e-mail e receipt, chave de idempotência separada por plano, exibição do relatório com dados técnicos e categorias CredPro, impressão/PDF e histórico privado. Validação e ativação comercial em outra etapa.

### Consolidação de release — 2026-12-18
Integração autorizada do frontend de operações e Histórico em release/commercial-v1. Backend consolidado no commit 63b3883 com migração 038 (037 preservada para o Raio-X). O Raio-X usa preço e disponibilidade do backend; Histórico segue fechado por configuração e produto inativo. Nenhuma configuração comercial alterada ou consulta tarifada. Validação funcional posterior pelo responsável.

### Ativação de SEO — 2026-12-18
Responsável optou pelo subdomínio Railway existente, sem novo domínio ou infraestrutura. Verificação Search Console por arquivo HTML público permanente. Configurar PUBLIC_INDEXING_ENABLED=true e APP_BASE_URL com a mesma origem HTTPS pública já usada pela proteção de origem. Apenas home e guia de usados integram o sitemap; áreas privadas permanecem com noindex e autenticação. Próximas ações: confirmar propriedade e enviar sitemap no Search Console; monitorar indexação. Nenhuma consulta veicular, compra ou alteração de flags comerciais.
