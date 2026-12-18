# SEO — lançamento comercial

## Implementação
- Next.js: metadata pública por página, URL canônica absoluta, Open Graph/Twitter com imagem automotiva existente, JSON-LD WebSite na home com nonce CSP.
- Home e guia de compra de usados são a lista explícita de URLs públicas; o sitemap é derivado dela. Não são geradas páginas por placa.
- Layout não indexável por padrão; áreas privadas e APIs recebem X-Robots-Tag adicional. Os controles de autenticação continuam obrigatórios. Robots não é um mecanismo de autorização.
- O guia é conteúdo editorial estático e não realiza consultas de fornecedores.
- A indexação continua dependente de PUBLIC_INDEXING_ENABLED=true e APP_BASE_URL contendo uma origem HTTPS válida. Não ativar sem decisão explícita.

## Publicação (após decisão do responsável)
1. Definir domínio definitivo, DNS, HTTPS e redirecionamentos da origem alternativa.
2. Confirmar APP_BASE_URL com a origem definitiva, incluindo todos os demais usos dessa variável (links e fluxos de segurança); não alterar isoladamente.
3. Confirmar que a vitrine exibe somente ofertas efetivamente disponíveis. Aprovar conteúdo jurídico antes do lançamento.
4. Cadastrar propriedade no Google Search Console, verificar domínio por DNS ou, para propriedade compatível, configurar GOOGLE_SITE_VERIFICATION com o token público da meta tag.
5. Após aprovação, ativar PUBLIC_INDEXING_ENABLED e publicar na branch monitorada. Conferir HTML, canonical, robots.txt, sitemap.xml, JSON-LD e cabeçalhos de páginas privadas, sem realizar consultas veiculares.
6. Enviar sitemap pelo Search Console; conferir indexação, duplicatas, cobertura e consultas orgânicas. Não solicitar indexação de páginas de pedido, código, placa ou relatório.
7. Auditar Core Web Vitals (LCP, CLS, INP), imagens e navegação móvel; manter movimento reduzido. Não afirmar aprovação sem medição.
8. Produzir conteúdo original baseado em intenção de busca e validar volume/concorrência; não criar páginas automáticas por placa ou promessas de cobertura não validada.

## Validação deste incremento
Dois testes offline de indexação aprovados em Node 24; sintaxe de next.config.mjs verificada. Build integral, renderização, auditoria de performance, Search Console e indexação real não executados nesta sessão. Nenhuma mudança no Railway, cobrança, consulta a fornecedor ou habilitação comercial.

### Ativação de SEO — 2026-12-18
Responsável optou pelo subdomínio Railway existente, sem novo domínio ou infraestrutura. Verificação Search Console por arquivo HTML público permanente. Configurar PUBLIC_INDEXING_ENABLED=true e APP_BASE_URL com a mesma origem HTTPS pública já usada pela proteção de origem. Apenas home e guia de usados integram o sitemap; áreas privadas permanecem com noindex e autenticação. Próximas ações: confirmar propriedade e enviar sitemap no Search Console; monitorar indexação. Nenhuma consulta veicular, compra ou alteração de flags comerciais.
