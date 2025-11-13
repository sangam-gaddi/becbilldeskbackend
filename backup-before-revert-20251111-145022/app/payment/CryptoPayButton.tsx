'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useSendTransaction, useAccount, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { toast } from 'sonner';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function CryptoPayButton() {
  const router = useRouter();
  const { isConnected, address } = useAccount();
  const { sendTransaction, data: hash, isPending } = useSendTransaction();
  const [isRecording, setIsRecording] = useState(false);

  // College wallet address from environment
  const collegeWallet = process.env.NEXT_PUBLIC_COLLEGE_WALLET as `0x${string}`;
  const demoAmount = process.env.NEXT_PUBLIC_DEMO_AMOUNT || '0.01';

  // Wait for transaction confirmation
  const { isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Handle successful transaction
  if (isConfirmed && hash && !isRecording) {
    setIsRecording(true);
    
    // Record payment in database
    fetch('/api/payments/crypto', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transactionHash: hash,
        walletAddress: address,
        amount: parseFloat(demoAmount),
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success('Payment Successful!', {
            description: 'Transaction confirmed and recorded.',
            action: {
              label: 'View on Etherscan',
              onClick: () => window.open(`https://sepolia.etherscan.io/tx/${hash}`, '_blank'),
            },
          });
          
          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            router.push('/dashboard');
            router.refresh();
          }, 2000);
        } else {
          toast.error('Payment recording failed', {
            description: data.error,
          });
        }
      })
      .catch((err) => {
        toast.error('Payment recording failed', {
          description: err.message,
        });
      });
  }

  const handlePayment = async () => {
    try {
      sendTransaction({
        to: collegeWallet,
        value: parseEther(demoAmount),
      });
      
      toast.info('Transaction Initiated', {
        description: 'Please confirm in your wallet',
      });
    } catch (error: any) {
      toast.error('Transaction Failed', {
        description: error.message,
      });
    }
  };

  if (!isConnected) {
    return (
      <div className="space-y-4">
        <div className="bg-yellow-50 border-2 border-yellow-400 p-4 rounded-lg">
          <p className="font-semibold text-yellow-900">⚠️ Connect Your Wallet</p>
          <p className="text-sm text-yellow-800 mt-1">
            You need to connect a Web3 wallet (like MetaMask) to pay with crypto.
          </p>
        </div>
        <ConnectButton />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-green-50 border-2 border-green-400 p-4 rounded-lg">
        <p className="font-semibold text-green-900">✅ Wallet Connected</p>
        <p className="text-sm text-green-800 mt-1">
          Address: {address?.slice(0, 6)}...{address?.slice(-4)}
        </p>
      </div>

      <button
        onClick={handlePayment}
        disabled={isPending || isConfirmed}
        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-lg"
      >
        {isPending && '⏳ Waiting for confirmation...'}
        {isConfirmed && '✅ Payment Confirmed!'}
        {!isPending && !isConfirmed && `💰 Pay ${demoAmount} ETH (Demo)`}
      </button>

      {hash && (
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <p className="font-semibold text-blue-900 text-sm">Transaction Hash:</p>
          <p className="text-xs text-blue-800 font-mono break-all mt-1">{hash}</p>
          <a
            href={`https://sepolia.etherscan.io/tx/${hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline text-sm mt-2 inline-block"
          >
            View on Etherscan →
          </a>
        </div>
      )}
    </div>
  );
}
