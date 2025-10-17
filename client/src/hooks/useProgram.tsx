import {useAnchorWallet, useConnection, useWallet} from "@solana/wallet-adapter-react";
import {AnchorProvider, setProvider, Program } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js"; // Import PublicKey for better typing
import { useMemo } from "react"; // Import useMemo for performance
import {PROGRAM_ID} from "../utils/constant";
import idl from "../idl/todo_app.json";
import type {TodoApp} from "../../types"; 

const programId = new PublicKey(PROGRAM_ID); 

export const useTodoProgram = (): Program<TodoApp> | null => {
    const {connection} = useConnection();
    const wallet = useAnchorWallet(); // This will be null if no wallet is connected

    const provider = useMemo(() => {
        if (!wallet) {
            return null; 
        }

        const anchorProvider = new AnchorProvider(
            connection,
            wallet,
            {
                commitment: "confirmed"
            }
        );
        return anchorProvider;

    }, [connection, wallet]); // Dependencies: connection and wallet
    console.log("programID: ", programId);
    const program = useMemo(() => {
        if (!provider) {
            return null; // No wallet/provider yet, so no program
        }

        const programInstance = new Program<TodoApp>(
            idl as TodoApp, 
            provider
        );
        return programInstance;

    }, [provider]); // Dependency: the provider instance

    return program;
};

