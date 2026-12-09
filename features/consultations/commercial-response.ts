type Operation = 'lookup' | 'checkout';

export const lookupDisabledMessage = 'A consulta por placa ainda não está disponível.';
export const lookupUnavailableMessage = 'Consulta temporariamente indisponível.';
export const checkoutDisabledMessage = 'A compra de relatórios ainda não está disponível.';
export const checkoutUnavailableMessage = 'Checkout indisponível.';

export class CommercialResponseError extends Error {
  readonly disabled: boolean;

  constructor(message: string, disabled = false) {
    super(message);
    this.disabled = disabled;
  }
}

export function commercialResponseError(operation: Operation, status: number, payload: unknown) {
  const error = typeof payload === 'object' && payload !== null
    ? payload as { code?: unknown; status?: unknown }
    : null;

  if (status === 429) return new CommercialResponseError('Aguarde antes de tentar novamente.');
  if (operation === 'lookup') {
    if (status === 404) return new CommercialResponseError('Veículo não encontrado na fonte consultada.');
    if (status === 503 && error?.code === 'PROVIDER_DISABLED') return new CommercialResponseError(lookupDisabledMessage, true);
    if (status === 503 && error?.status === 'budget_exhausted') return new CommercialResponseError('O limite de consultas gratuitas foi atingido.');
    return new CommercialResponseError(lookupUnavailableMessage);
  }

  if (status === 503 && error?.code === 'CHECKOUT_DISABLED') {
    return new CommercialResponseError(checkoutDisabledMessage, true);
  }
  return new CommercialResponseError(checkoutUnavailableMessage);
}

export async function postCommercial<T>(operation: Operation, body: unknown): Promise<T> {
  const path = operation === 'lookup' ? '/api/consultations' : '/api/orders';
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  }).catch(() => { throw commercialResponseError(operation, 0, null); });

  const payload = await response.json().catch(() => null);
  if (!response.ok || payload === null) throw commercialResponseError(operation, response.status, payload);
  return payload;
}
