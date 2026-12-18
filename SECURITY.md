# Segurança do frontend

O navegador fornece dados sem autoridade comercial. O BFF valida origem, lê corpos JSON limitados a 4 KiB e envia a sessão ao backend. Identidade, preço, autorização e reservas são conferidos no serviço. O PDF usa apenas os dados privados já liberados ao navegador.

Os cabeçalhos incluem HSTS, nosniff, política de Referer e Permissions Policy. CSP restringe enquadramento, URL base, objetos e frames. O widget Turnstile usa o frame de `challenges.cloudflare.com`. A etapa de CSP com nonce e política de execução de scripts continua pendente. Os encaminhamentos de prévia e pedidos preservam a indicação de retry HTTP 429.

## CSP de scripts

As páginas HTML recebem nonce criptográfico por resposta e CSP com `strict-dynamic` em produção. O BFF sobrescreve o nonce recebido do cliente. Respostas HTML com nonce marcam cache privado e `no-store`. O widget Turnstile recebe o mesmo nonce por contexto e preserva a origem do frame Cloudflare. O teste HTTP local verificou nonces distintos e correspondência com todos os scripts da home. O desafio Turnstile com as chaves reais permanece pendente.

## Bulkheads de ingresso

POST de prévia, autenticação por e-mail e checkout guest recebem cada um 12 slots simultâneos por processo. O excesso retorna 429 antes de ler o corpo ou encaminhar ao backend; os slots são liberados inclusive em falha. Preserva as cotas distribuídas, Turnstile e reserva de custo do backend. Não limita webhooks ou requisições de indexação. Não substitui mitigação de DDoS na borda: Railway Edge Rules exigem configuração e elegibilidade do plano. Não introduz serviço pago, cache de dados pessoais ou dependência externa.
