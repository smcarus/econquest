import React, { createContext, useContext } from 'react';

/**
 * Whether the Markets and trading screens are on (src/utils/marketsSwitch.ts). App reads the
 * switch from the server and provides it; anything outside the provider (tests, a lone panel)
 * sees it on, as before the switch existed.
 */
const MarketsContext = createContext<boolean>(true);

export const MarketsProvider: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => (
  <MarketsContext.Provider value={on}>{children}</MarketsContext.Provider>
);

export function useMarketsOn(): boolean {
  return useContext(MarketsContext);
}
