'use client';

import { createContext, useContext, type ReactNode } from 'react';

const Nonce = createContext<string | undefined>(undefined);

export function NonceProvider({ nonce, children }: { nonce: string | undefined; children: ReactNode }) {
  return <Nonce.Provider value={nonce}>{children}</Nonce.Provider>;
}

export function useCspNonce() {
  return useContext(Nonce);
}
