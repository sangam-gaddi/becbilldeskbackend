'use client';

import * as React from 'react';
import {
  RainbowKitProvider,
  getDefaultConfig,
} from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import '@rainbow-me/rainbowkit/styles.css';

// Get Project ID from WalletConnect Cloud
const projectId = process.env.NEXT_PUBLIC_WC_PROJECT_ID || '';

if (!projectId || projectId === 'your-walletconnect-project-id-here') {
  console.warn('⚠️  NEXT_PUBLIC_WC_PROJECT_ID not configured in .env.local');
}

// Configure Wagmi with Sepolia testnet
const config = getDefaultConfig({
  appName: 'BVV Sangha College Fee Payment',
  projectId: projectId || 'fallback-project-id',
  chains: [sepolia],
  ssr: true,
});

// Setup Query Client
const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
