use anchor_lang::prelude::*;
use anchor_spl::associated_token::AssociatedToken;
use anchor_spl::token::{self, Mint, Token, TokenAccount, TransferChecked};

declare_id!("Bet1nG1111111111111111111111111111111111111");

#[program]
pub mod betting {
    use super::*;

    pub fn initialize_platform(ctx: Context<InitializePlatform>, fee_bps: u16, usdc_mint: Pubkey) -> Result<()> {
        let platform = &mut ctx.accounts.platform;
        require!(platform.bump == 0, BetError::AlreadyInitialized);
        platform.bump = *ctx.bumps.get("platform").unwrap();
        platform.authority = ctx.accounts.authority.key();
        platform.fee_bps = fee_bps;
        platform.usdc_mint = usdc_mint;
        Ok(())
    }

    pub fn create_bet_request(ctx: Context<CreateBetRequest>, amount: u64, total_odds_bps: u32, expires_at: i64, client_seed: [u8; 16]) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        require!(amount > 0, BetError::InvalidAmount);
        require!(expires_at > now, BetError::Expired);
        // Initialize Bet account
        let bet = &mut ctx.accounts.bet;
        bet.bump = *ctx.bumps.get("bet").unwrap();
        bet.bettor = ctx.accounts.bettor.key();
        bet.amount = amount;
        bet.total_odds_bps = total_odds_bps;
        bet.expires_at = expires_at;
        bet.status = BetStatus::Pending as u8;
        bet.executor = Pubkey::default();
        bet.client_seed = client_seed;

        // Transfer USDC into program-owned escrow ATA
        let cpi_accounts = TransferChecked {
            from: ctx.accounts.bettor_usdc_ata.to_account_info(),
            to: ctx.accounts.escrow_ata.to_account_info(),
            mint: ctx.accounts.usdc_mint.to_account_info(),
            authority: ctx.accounts.bettor.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts);
        token::transfer_checked(cpi_ctx, amount, ctx.accounts.usdc_mint.decimals)?;

        Ok(())
    }

    pub fn accept_bet_request(ctx: Context<AcceptBetRequest>) -> Result<()> {
        let bet = &mut ctx.accounts.bet;
        let now = Clock::get()?.unix_timestamp;
        require!(bet.status == BetStatus::Pending as u8, BetError::InvalidStatus);
        require!(now <= bet.expires_at, BetError::Expired);
        bet.executor = ctx.accounts.executor.key();
        bet.status = BetStatus::Accepted as u8;
        Ok(())
    }

    pub fn resolve_bet(ctx: Context<ResolveBet>, outcome_win: bool) -> Result<()> {
        let bet = &mut ctx.accounts.bet;
        require!(bet.status == BetStatus::Accepted as u8, BetError::InvalidStatus);
        require_keys_eq!(ctx.accounts.usdc_mint.key(), ctx.accounts.platform.usdc_mint, BetError::WrongMint);
        // Fee = amount * fee_bps / 10000
        let fee = bet
            .amount
            .checked_mul(ctx.accounts.platform.fee_bps as u64)
            .ok_or(BetError::MathOverflow)?
            .checked_div(10_000)
            .ok_or(BetError::MathOverflow)?;
        let payout = bet.amount.checked_sub(fee).ok_or(BetError::MathOverflow)?;

        // Transfer from escrow (authority = bet PDA) to destination(s)
        let seeds: &[&[u8]] = &[
            b"bet",
            bet.bettor.as_ref(),
            &bet.client_seed,
            &[bet.bump],
        ];
        let signer: &[&[&[u8]]] = &[seeds];

        // Pay fee to platform authority ATA
        if fee > 0 {
            let cpi_fee = TransferChecked {
                from: ctx.accounts.escrow_ata.to_account_info(),
                to: ctx.accounts.platform_fee_ata.to_account_info(),
                mint: ctx.accounts.usdc_mint.to_account_info(),
                authority: ctx.accounts.bet.to_account_info(),
            };
            let cpi_ctx = CpiContext::new_with_signer(ctx.accounts.token_program.to_account_info(), cpi_fee, signer);
            token::transfer_checked(cpi_ctx, fee, ctx.accounts.usdc_mint.decimals)?;
        }

        // Destination: bettor if win, else executor
        let to_acc = if outcome_win { &ctx.accounts.bettor_usdc_ata } else { &ctx.accounts.executor_usdc_ata };
        if payout > 0 {
            let cpi_payout = TransferChecked {
                from: ctx.accounts.escrow_ata.to_account_info(),
                to: to_acc.to_account_info(),
                mint: ctx.accounts.usdc_mint.to_account_info(),
                authority: ctx.accounts.bet.to_account_info(),
            };
            let cpi_ctx = CpiContext::new_with_signer(ctx.accounts.token_program.to_account_info(), cpi_payout, signer);
            token::transfer_checked(cpi_ctx, payout, ctx.accounts.usdc_mint.decimals)?;
        }

        bet.status = BetStatus::Resolved as u8;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializePlatform<'info> {
    #[account(
        init,
        payer = authority,
        seeds = [b"platform"],
        bump,
        space = 8 + Platform::LEN
    )]
    pub platform: Account<'info, Platform>;

    /// CHECK: platform authority
    #[account(mut)]
    pub authority: Signer<'info>;
    pub system_program: Program<'info, System>;
}

#[derive(Accounts)]
#[instruction(amount: u64, total_odds_bps: u32, expires_at: i64, client_seed: [u8; 16])]
pub struct CreateBetRequest<'info> {
    #[account(seeds = [b"platform"], bump = platform.bump)]
    pub platform: Account<'info, Platform>;

    #[account(
        init,
        payer = bettor,
        space = 8 + Bet::LEN,
        seeds = [b"bet", bettor.key().as_ref(), client_seed.as_ref()],
        bump
    )]
    pub bet: Account<'info, Bet>;

    /// Program-owned escrow ATA for USDC, owner = bet PDA
    #[account(
        init,
        payer = bettor,
        associated_token::mint = usdc_mint,
        associated_token::authority = bet,
    )]
    pub escrow_ata: Account<'info, TokenAccount>;

    #[account(mut)]
    pub bettor: Signer<'info>;
    #[account(mut, associated_token::mint = usdc_mint, associated_token::authority = bettor)]
    pub bettor_usdc_ata: Account<'info, TokenAccount>;
    pub usdc_mint: Account<'info, Mint>;
    pub token_program: Program<'info, Token>;
    pub associated_token_program: Program<'info, AssociatedToken>;
    pub system_program: Program<'info, System>;
}

#[derive(Accounts)]
pub struct AcceptBetRequest<'info> {
    #[account(seeds = [b"platform"], bump = platform.bump)]
    pub platform: Account<'info, Platform>;
    #[account(mut)]
    pub bet: Account<'info, Bet>;
    pub executor: Signer<'info>;
}

#[derive(Accounts)]
pub struct ResolveBet<'info> {
    #[account(seeds = [b"platform"], bump = platform.bump)]
    pub platform: Account<'info, Platform>;
    #[account(mut)]
    pub bet: Account<'info, Bet>;
    #[account(mut)]
    pub escrow_ata: Account<'info, TokenAccount>;
    #[account(mut)]
    pub bettor_usdc_ata: Account<'info, TokenAccount>;
    #[account(mut)]
    pub executor_usdc_ata: Account<'info, TokenAccount>;
    #[account(mut)]
    pub platform_fee_ata: Account<'info, TokenAccount>;
    pub usdc_mint: Account<'info, Mint>;
    pub token_program: Program<'info, Token>;
}

#[account]
pub struct Platform {
    pub bump: u8,
    pub authority: Pubkey,
    pub fee_bps: u16,
    pub usdc_mint: Pubkey,
}
impl Platform { pub const LEN: usize = 1 + 32 + 2 + 32; }

#[account]
pub struct Bet {
    pub bump: u8,
    pub bettor: Pubkey,
    pub amount: u64,
    pub total_odds_bps: u32,
    pub expires_at: i64,
    pub status: u8,
    pub executor: Pubkey,
    pub client_seed: [u8; 16],
}
impl Bet { pub const LEN: usize = 1 + 32 + 8 + 4 + 8 + 1 + 32 + 16; }

#[repr(u8)]
pub enum BetStatus { Pending = 0, Accepted = 1, Resolved = 2, Expired = 3 }

#[error_code]
pub enum BetError {
    #[msg("Bet already initialized")] AlreadyInitialized,
    #[msg("Invalid amount")] InvalidAmount,
    #[msg("Bet expired")] Expired,
    #[msg("Invalid status for operation")] InvalidStatus,
    #[msg("Math overflow")] MathOverflow,
    #[msg("Wrong USDC mint")] WrongMint,
}

// client_seed is provided by client; we no longer derive from slot to ensure predictability
