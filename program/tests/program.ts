
import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { TodoApp } from "../target/types/todo_app";
import { assert } from "chai"; // Standard library for assertions

// ------------------------------------------------
// GLOBAL SETUP (Outside describe block)
// This ensures environment and provider are set before any tests run.
// ------------------------------------------------

// Define the PDA seed constant
const TODO_SEED = "todo";

// 1. Get the Provider and set the environment
const provider = anchor.AnchorProvider.env();
anchor.setProvider(provider);

// 2. Get the program instance and connected wallet
const program = anchor.workspace.TodoApp as Program<TodoApp>;
const wallet = provider.wallet; 

// Log the public key to verify the wallet is loaded
console.log(`Anchor Wallet Public Key: ${wallet.publicKey.toBase58()}`);


describe("TodoApp", () => {
    
    let userTodoAccount: anchor.web3.PublicKey;
    let bump: number; 
    
    // Derive the PDA before running tests
    before(async ()=>{
        // PDA derivation using the wallet's public key
        [userTodoAccount, bump] = await anchor.web3.PublicKey.findProgramAddress(
            [
                Buffer.from(TODO_SEED), 
                // Ensure wallet.publicKey is defined before calling toBuffer()
                wallet.publicKey.toBuffer() 
            ],
            // FIX: Corrected 'progamId' to 'programId'
            program.programId 
        );
        console.log(`User Todo Account PDA: ${userTodoAccount.toBase58()}`);
    })

    it("1. Initializes the user todo account (PDA)", async () => {
        const tx = await program.methods.initialize().accounts({
            // FIX: Renamed 'singer' to 'signer' to match Rust
            signer: wallet.publicKey, 
            userTodoAccount: userTodoAccount,
            systemProgram: anchor.web3.SystemProgram.programId,
        }).rpc();

        console.log("Initialization transaction signature:", tx);
        const account = await program.account.userTodoAccount.fetch(userTodoAccount);
        
        assert.ok(
            account.authority.equals(wallet.publicKey),
            "Authority should match the signer's public key"
        );
        assert.equal(
            account.todos.length, 0, "Todos array should be empty after initialization"
        );
    });

    it("2. Creates a new todo item", async ()=>{
        const task = "Buy groceries and feed the cat";

        const tx = await program.methods.createTodo(task).accounts({
            authority: wallet.publicKey,
            userTodoAccount: userTodoAccount
        }).rpc();

        console.log("Create Todo transaction signature:", tx);
        const account = await program.account.userTodoAccount.fetch(userTodoAccount);

        const newTodo = account.todos[0];

        assert.equal(account.todos.length, 1, "One todo should have been created");
        // FIX: Anchor converts snake_case (is_completed) to camelCase (isCompleted)
        assert.equal(newTodo.isCompleted, false, "The created todo initially should be marked false"); 
        assert.equal(newTodo.task, task, "The task content should match the input string");

        // Check timestamps
        assert.isTrue(newTodo.createdAt.toNumber() > 0, "Created timestamp should be set");
        assert.isTrue(newTodo.deadlineAt.toNumber() === newTodo.createdAt.toNumber(), "Deadline should equal created_at");
    }); 

    it("3. Marks the existing todo as completed", async () => {
        const todoIndex = 0; // We only have one todo, at index 0

        // Call the mark_completed instruction
        const tx = await program.methods
          .markCompleted(todoIndex)
          .accounts({
            userTodoAccount: userTodoAccount,
            authority: wallet.publicKey,
          })
          .rpc();

        console.log("Mark Completed transaction signature:", tx);

        // Fetch the account data one last time
        const account = await program.account.userTodoAccount.fetch(userTodoAccount);

        const completedTodo = account.todos[todoIndex];

        // Verify the status is now true
        assert.equal(completedTodo.isCompleted, true, "The todo item should now be marked as completed");
    });

    it("4. Fails when marking an invalid index as completed", async () => {
        const invalidIndex = 100;

        try {
          // Try to call the mark_completed instruction with an index that is out of bounds
          await program.methods
            .markCompleted(invalidIndex)
            .accounts({
              userTodoAccount: userTodoAccount,
              authority: wallet.publicKey,
            })
            .rpc();

          // If the transaction succeeds, the test should fail
          assert.fail("The transaction should have failed with InvalidIndex error");

        } catch (error) {
          // Check if the error message is the expected custom Anchor error
          const expectedErrorMsg = "Invalid index";
          assert.include(error.message, expectedErrorMsg, "Transaction should fail with the CustomError::InvalidIndex message");
        }
    });
});
