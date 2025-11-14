import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import '@solana/wallet-adapter-react-ui/styles.css';
import { Wallet } from 'lucide-react';

export default function WalletButton() {
  const { publicKey, connected } = useWallet();

  return (
    <div className="flex items-center space-x-2">
      {connected && publicKey && (
        <div className="hidden lg:flex items-center space-x-2 bg-white/10 rounded-lg px-3 py-2">
          <Wallet className="w-4 h-4 text-white" />
          <span className="text-white text-xs font-mono">
            {publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)}
          </span>
        </div>
      )}
      <WalletMultiButton 
        className="!bg-white !text-facebook-blue !rounded-lg !px-4 !py-2 !text-sm !font-medium hover:!bg-blue-50 !transition-colors"
        data-testid="button-wallet"
      />
    </div>
  );
}
