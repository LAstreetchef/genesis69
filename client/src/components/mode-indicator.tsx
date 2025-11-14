import { useWallet } from '@solana/wallet-adapter-react';
import { Database, Blocks } from 'lucide-react';
import { SOLANA_NETWORK, GENESIS69_PROGRAM_ID } from '@/lib/solana';

export default function ModeIndicator() {
  const { connected, publicKey } = useWallet();

  return (
    <div className="bg-blue-50 border-b border-blue-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <div className="flex items-center justify-center space-x-2 flex-wrap">
          {connected ? (
            <>
              <div className="flex items-center space-x-2">
                <Blocks className="w-4 h-4 text-green-600" data-testid="icon-blockchain" />
                <span className="text-sm font-medium text-green-700" data-testid="text-mode-blockchain">
                  🟢 Solana Testnet Connected
                </span>
              </div>
              <span className="text-xs text-gray-600 hidden lg:inline">
                • Blockchain transactions active • Program: {GENESIS69_PROGRAM_ID.toBase58().slice(0, 8)}...
              </span>
            </>
          ) : (
            <>
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-blue-600" data-testid="icon-simulation" />
                <span className="text-sm font-medium text-blue-700" data-testid="text-mode-simulation">
                  Simulation Mode (Database Only)
                </span>
              </div>
              <span className="text-xs text-gray-600 hidden sm:inline">
                • Click "Connect Wallet" to activate Solana testnet
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
