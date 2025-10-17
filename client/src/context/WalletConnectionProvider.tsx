import {React} from 'react';
import {WalletProvider, ConnectionProvider} from "@solana/wallet-adapter-react";
import {clusterApiUrl} from "@solana/web3.js";
import "@solana/wallet-adapter-react-ui/styles.css";
import {WalletModalProvider} from "@solana/wallet-adapter-react-ui";

export const WalletConnectionProvider = ({children}:{
    children: React.ReactNode
})=>{
    const endpoint = clusterApiUrl("devnet");
    const wallets = [];  
    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                 <WalletModalProvider>
                     {children}
                </WalletModalProvider>
            </WalletProvider> 
        </ConnectionProvider>
    )
}

