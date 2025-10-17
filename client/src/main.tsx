import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {WalletConnectionProvider} from "./context/WalletConnectionProvider";
import {Buffer} from "buffer";

window.Buffer = Buffer;
createRoot(document.getElementById('root')!).render(
  <>
    <WalletConnectionProvider>
         <App />
    </WalletConnectionProvider>
  </>,
)
