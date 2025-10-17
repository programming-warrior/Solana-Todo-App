import { useState, useEffect } from 'react'
import './App.css'
import {useWallet} from "@solana/wallet-adapter-react";
import {WalletMultiButton} from "@solana/wallet-adapter-react-ui";
import idl from "./idl/todo_app.json";
import CreateTodo from "./components/createTodo";
import {Buffer} from "buffer";

function App() {
    const {publicKey, connected}  = useWallet();
    console.log(publicKey); 
    console.log(Buffer.from("hey there"))
     return(

        <div>
            hey man how you doing
            <div>
                <h1>Connect your wallet </h1>
                <WalletMultiButton/>
            </div>
            <CreateTodo/>            
        </div>
    )
}

export default App
