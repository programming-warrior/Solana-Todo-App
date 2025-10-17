use anchor_lang::prelude::*;

declare_id!("BHXo2zk2FJb5sKEpMSXVY72QRBQEv54dVYk8pXy6GZwT");


#[error_code]
pub enum CustomError {
    #[msg("Invalid index")]
    InvalidIndex,
}

#[program]
pub mod TodoApp{
    use super::*;

    pub fn initialize(ctx:Context<Initialize>)->Result<()>{
        let acc = &mut ctx.accounts.user_todo_account; 
        acc.authority = ctx.accounts.signer.key();
        acc.todos = vec![];
        Ok(())
    }
    pub fn create_todo(ctx: Context<CreateTodo>, task:String)->Result<()>{
        let acc = &mut ctx.accounts.user_todo_account;
        let curr_time = Clock::get()?.unix_timestamp;
        let deadline = curr_time;
        let todo = Todo{
            task,
            created_at: curr_time,
            deadline_at: deadline,
            is_completed: false
        };
        acc.todos.push(todo);
        Ok(())
    }
    pub fn mark_completed(ctx:Context<MarkCompleted>, index: u32)->Result<()>{
        let acc = &mut ctx.accounts.user_todo_account;
        let i = index as usize;
        require!(i < acc.todos.len(), CustomError::InvalidIndex);
        acc.todos[i].is_completed = true;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct MarkCompleted<'info>{
    pub authority: Signer<'info>,
    #[account(mut, has_one = authority)]
    pub user_todo_account: Account<'info, UserTodoAccount>
}
#[derive(Accounts)]
pub struct CreateTodo<'info>{
    #[account(mut, has_one = authority)]
    pub user_todo_account: Account<'info, UserTodoAccount>,
    pub authority: Signer<'info>,   
}

#[derive(Accounts)]
pub struct Initialize<'info>{
    #[account(mut)]
    pub signer: Signer<'info>,
    #[account(
        init,
        space = 8 + 32 + 4 + 50 * (1 + 8 + 8 + 4 + 100), //8 btye for anchor discriminator, 32 byte for publickey, 4 byte for
        payer = signer,
        seeds = [b"todo",  signer.key().as_ref()],
        bump
    )]
    pub user_todo_account: Account<'info, UserTodoAccount>,

    pub system_program: Program<'info, System>
}
#[account]
pub struct UserTodoAccount{
    pub authority: Pubkey,
    pub todos: Vec<Todo>
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct Todo{
    pub task: String,
    pub is_completed: bool,
    pub created_at : i64,
    pub deadline_at : i64,
}

