# Segurança do frontend

O navegador fornece dados sem autoridade comercial. O BFF valida origem, lê corpos JSON limitados a 4 KiB e envia a sessão ao backend. Identidade, preço, autorização e reservas são conferidos no serviço. O PDF usa apenas os dados privados já liberados ao navegador.

Os cabeçalhos incluem HSTS, nosniff, política de Referer e Permissions Policy. CSP restringe enquadramento, URL base, objetos e frames. O widget Turnstile usa o frame de `challenges.cloudflare.com`. A etapa de CSP com nonce e política de execução de scripts continua pendente. Os encaminhamentos de prévia e pedidos preservam a indicação de retry HTTP 429.
