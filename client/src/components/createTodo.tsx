import React, { useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useWallet } from "@solana/wallet-adapter-react"; // ⬅️ Import useWallet
import { PROGRAM_ID, TODO_SEED } from "../utils/constant";
import { useTodoProgram } from "../hooks/useProgram";

const CreateTodo: React.FC = () => { 
  const wallet = useWallet(); // ⬅️ Access useWallet directly
  const { publicKey, sendTransaction } = wallet;
    console.log("create todo component");  
  const [task, setTask] = useState("");
  
  const program = useTodoProgram();

  if (!program || !publicKey) {
    return (
      <div className="flex gap-2 mb-4">
        connect your wallet first
      </div>
    );
  }

  const createTodo = async () => {
    // Basic input validation
    if (!task.trim()) return alert("Task cannot be empty!");
    
    // The publicKey check is now implicitly handled by the return/guard above, 
    // but a check here is still good practice before the transaction.
    if (!publicKey) return alert("Wallet not connected!");
    console.log(publicKey);
    try {
        // 3. Find the Program Derived Address (PDA)
        // Use publicKey.toBuffer() for the signer's key
        console.log(TODO_SEED);
        const buf = Buffer.from(TODO_SEED);
        console.log(buf);
        console.log(publicKey.toBuffer());
        const [userPda] = PublicKey.findProgramAddressSync(
          [ buf , publicKey.toBuffer()], // Use the local publicKey
          PROGRAM_ID
        );

        // 4. Send the Transaction
        await program.methods
          .createTodo(task)
          .accounts({
            userTodoAccount: userPda,
            authority: publicKey, // Use the local publicKey
          })
          .rpc(); // .rpc() handles signing and sending via the AnchorProvider

        alert("✅ Todo created!");
        setTask("");
        
    } catch (error) {
        console.error("Error creating todo:", error);
        alert("Failed to create todo. Check console for details.");
    }
  };

  return (
    <div className="flex gap-2 mb-4">
      <input
        className="border p-2 flex-1 rounded"
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder="Enter new task"
      />
      <button onClick={createTodo} className="bg-blue-600 text-white px-4 py-2 rounded">
        Add
      </button>
    </div>
  );
};

export default CreateTodo;
