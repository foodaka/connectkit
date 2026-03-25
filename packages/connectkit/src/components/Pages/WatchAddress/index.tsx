import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useContext } from '../../ConnectKit';
import { isAddress, getAddress } from 'viem';
import { normalize } from 'viem/ens';
import { getEnsAddress } from 'viem/actions';
import { useConfig } from 'wagmi';

import {
  Container,
  InputContainer,
  AddressInput,
  ErrorMessage,
  ResolvedAddress,
} from './styles';
import {
  PageContent,
  ModalContent,
  ModalH1,
  ModalBody,
} from '../../Common/Modal/styles';
import Button from '../../Common/Button';
import { useConnect } from '../../../hooks/useConnect';
import { useConnector } from '../../../hooks/useConnectors';
import {
  setWatchAddress,
  WATCH_CONNECTOR_ID,
} from '../../../connectors/watchConnector';
import type { Address } from 'viem';

const WatchAddress: React.FC = () => {
  const context = useContext();
  const config = useConfig();
  const { connect } = useConnect();
  const watchConnector = useConnector(WATCH_CONNECTOR_ID);

  const [input, setInput] = useState('');
  const [resolvedAddress, setResolvedAddress] = useState<Address | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resolveInput = useCallback(
    async (value: string) => {
      // Clear previous state
      setResolvedAddress(null);
      setError(null);

      const trimmed = value.trim();
      if (!trimmed) {
        setIsResolving(false);
        return;
      }

      // Check if it's a valid hex address
      if (trimmed.startsWith('0x')) {
        if (isAddress(trimmed)) {
          setResolvedAddress(getAddress(trimmed));
          setIsResolving(false);
        } else {
          setError('Invalid address');
          setIsResolving(false);
        }
        return;
      }

      // Otherwise try ENS resolution
      setIsResolving(true);
      try {
        const normalizedName = normalize(trimmed);
        const client = config.getClient({ chainId: 1 });
        const address = await getEnsAddress(client, {
          name: normalizedName,
        });

        if (address) {
          setResolvedAddress(address);
          setError(null);
        } else {
          setError('ENS name not found');
        }
      } catch (e) {
        setError('Could not resolve ENS');
      } finally {
        setIsResolving(false);
      }
    },
    [config]
  );

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    const trimmed = input.trim();
    if (!trimmed) {
      setResolvedAddress(null);
      setError(null);
      setIsResolving(false);
      return;
    }

    // Hex addresses resolve immediately
    if (trimmed.startsWith('0x')) {
      resolveInput(trimmed);
      return;
    }

    // Debounce ENS lookups by 500ms
    setIsResolving(true);
    debounceRef.current = setTimeout(() => {
      resolveInput(trimmed);
    }, 500);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [input, resolveInput]);

  const handleSubmit = () => {
    if (!resolvedAddress || !watchConnector) return;

    setWatchAddress(resolvedAddress);
    connect({ connector: watchConnector });
    context.setOpen(false);
  };

  const canSubmit = !!resolvedAddress && !isResolving && !error;

  return (
    <PageContent style={{ width: 312 }}>
      <Container>
        <ModalContent style={{ gap: 8 }}>
          <ModalH1>Watch Address</ModalH1>
          <ModalBody>
            Enter an Ethereum address or ENS name to view in read-only mode.
          </ModalBody>
        </ModalContent>

        <InputContainer>
          <AddressInput
            $hasError={!!error}
            type="text"
            placeholder="0x... or vitalik.eth"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canSubmit) {
                handleSubmit();
              }
            }}
            autoFocus
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
          />
        </InputContainer>

        {error && (
          <ErrorMessage
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
          >
            {error}
          </ErrorMessage>
        )}

        {resolvedAddress && !error && input.trim() && !input.trim().startsWith('0x') && (
          <ResolvedAddress
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
          >
            {resolvedAddress}
          </ResolvedAddress>
        )}

        <Button
          disabled={!canSubmit}
          onClick={handleSubmit}
          waiting={isResolving}
        >
          {isResolving ? 'Resolving...' : 'Watch Address'}
        </Button>
      </Container>
    </PageContent>
  );
};

export default WatchAddress;
