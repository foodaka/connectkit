import { type Address, type Chain } from 'viem';
import { createConnector } from 'wagmi';

// Module-level state
let _watchedAddress: Address | null = null;
let _chainId: number = 1; // default mainnet

// Setter for the modal to call BEFORE connect()
export const setWatchAddress = (address: Address) => {
  _watchedAddress = address;
};
export const getWatchAddress = (): Address | null => _watchedAddress;

export const WATCH_CONNECTOR_ID = 'watch';

/**
 * Custom error class for watch mode operations that require signing.
 */
export class WatchModeError extends Error {
  isWatchMode = true;
  constructor() {
    super('Cannot sign in watch mode. Connect a wallet to transact.');
    this.name = 'WatchModeError';
  }
}

/**
 * A custom wagmi v2 connector that allows users to "watch" an Ethereum address
 * in read-only mode without any signing capabilities.
 */
export const watchConnector = createConnector((config) => ({
  id: WATCH_CONNECTOR_ID,
  name: 'Watch Address',
  type: 'watch' as const,

  async connect() {
    if (!_watchedAddress) {
      throw new Error('No watch address set. Call setWatchAddress() first.');
    }
    return {
      accounts: [_watchedAddress] as readonly Address[],
      chainId: _chainId,
    };
  },

  async disconnect() {
    _watchedAddress = null;
    _chainId = 1;
  },

  async getAccounts() {
    return (_watchedAddress ? [_watchedAddress] : []) as readonly Address[];
  },

  async getChainId() {
    return _chainId;
  },

  async isAuthorized() {
    return !!_watchedAddress;
  },

  async getProvider() {
    // Return undefined — watch mode has no real provider.
    // wagmi will fall back to the public client for read operations.
    return undefined;
  },

  async switchChain({ chainId }: { chainId: number }): Promise<Chain> {
    const chain = config.chains.find((c) => c.id === chainId);
    if (!chain) throw new Error(`Chain ${chainId} not configured`);
    _chainId = chainId;
    config.emitter.emit('change', { chainId });
    return chain;
  },

  // Write methods throw WatchModeError
  async signMessage(): Promise<never> {
    throw new WatchModeError();
  },
  async signTypedData(): Promise<never> {
    throw new WatchModeError();
  },

  onAccountsChanged() {},
  onChainChanged(chainId: string) {
    _chainId = Number(chainId);
    config.emitter.emit('change', { chainId: _chainId });
  },
  onDisconnect() {
    _watchedAddress = null;
    _chainId = 1;
  },
}));
