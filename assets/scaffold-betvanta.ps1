# scaffold-betvanta.ps1
# Creates the BetVanta monorepo skeleton for Expo SDK 53 + Anchor + Workers.
$ErrorActionPreference = "Stop"

$root = Join-Path (Get-Location) "betvanta"

# --- Directories ---
$dirs = @(
  "$root",
  "$root/.tooling",
  "$root/packages/types/src",
  "$root/packages/sdk/src/api",
  "$root/packages/sdk/src/chain",
  "$root/packages/ui/src/components",
  "$root/packages/ui/src/theme",

  "$root/apps/mobile/assets/fonts",
  "$root/apps/mobile/assets/images",
  "$root/apps/mobile/app/(tabs)",
  "$root/apps/mobile/src/auth",
  "$root/apps/mobile/src/wallet/adapters",
  "$root/apps/mobile/src/wallet/kit",
  "$root/apps/mobile/src/chain/anchor/idl",
  "$root/apps/mobile/src/chain/anchor",
  "$root/apps/mobile/src/chain",
  "$root/apps/mobile/src/api",
  "$root/apps/mobile/src/state",
  "$root/apps/mobile/src/components/VantaPicks",
  "$root/apps/mobile/src/components/Executor",
  "$root/apps/mobile/src/components/Frame",
  "$root/apps/mobile/src/lib",
  "$root/apps/mobile/src/actions",
  "$root/apps/mobile/src/theme",

  "$root/apps/workers/src/routes",
  "$root/apps/workers/src/services",
  "$root/apps/workers/src/schemas",
  "$root/apps/workers/src/do",

  "$root/programs/anchor/programs/betvanta_core/src",
  "$root/programs/anchor/programs/betting/src",
  "$root/programs/anchor/programs/staking/src",
  "$root/programs/anchor/programs/payouts/src",
  "$root/programs/anchor/programs/governance/src",
  "$root/programs/anchor/programs/vantapicks/src",
  "$root/programs/anchor/tests",
  "$root/programs/anchor/scripts",

  "$root/db/seeds",
  "$root/scripts",
  "$root/.github/workflows"
)

# --- Files (empty) ---
$files = @(
  "$root/README.md",
  "$root/LICENSE",
  "$root/.gitignore",
  "$root/.editorconfig",
  "$root/pnpm-workspace.yaml",
  "$root/turbo.json",
  "$root/.tooling/tsconfig.base.json",
  "$root/.tooling/eslint.base.cjs",
  "$root/.tooling/prettier.config.cjs",
  "$root/.tooling/commitlint.config.cjs",

  "$root/packages/types/package.json",
  "$root/packages/types/tsconfig.json",
  "$root/packages/types/src/index.ts",

  "$root/packages/sdk/package.json",
  "$root/packages/sdk/tsconfig.json",
  "$root/packages/sdk/src/index.ts",
  "$root/packages/sdk/src/auth.ts",
  "$root/packages/sdk/src/api/bets.ts",
  "$root/packages/sdk/src/api/picks.ts",
  "$root/packages/sdk/src/api/frames.ts",
  "$root/packages/sdk/src/chain/anchorClient.ts",
  "$root/packages/sdk/src/chain/ids.ts",
  "$root/packages/sdk/src/chain/spl.ts",

  "$root/packages/ui/package.json",
  "$root/packages/ui/tsconfig.json",
  "$root/packages/ui/src/index.ts",
  "$root/packages/ui/src/components/Button.tsx",
  "$root/packages/ui/src/components/Card.tsx",
  "$root/packages/ui/src/components/Badge.tsx",
  "$root/packages/ui/src/components/Sheet.tsx",
  "$root/packages/ui/src/theme/colors.ts",
  "$root/packages/ui/src/theme/tokens.ts",

  "$root/apps/mobile/package.json",
  "$root/apps/mobile/app.config.ts",
  "$root/apps/mobile/eas.json",
  "$root/apps/mobile/babel.config.js",
  "$root/apps/mobile/tsconfig.json",
  "$root/apps/mobile/metro.config.js",
  "$root/apps/mobile/.env.example",

  "$root/apps/mobile/app/_layout.tsx",
  "$root/apps/mobile/app/login.tsx",
  "$root/apps/mobile/app/(tabs)/index.tsx",
  "$root/apps/mobile/app/(tabs)/vanta-picks.tsx",
  "$root/apps/mobile/app/(tabs)/place-bet.tsx",
  "$root/apps/mobile/app/(tabs)/executor-dashboard.tsx",
  "$root/apps/mobile/app/(tabs)/profile.tsx",
  "$root/apps/mobile/app/(tabs)/admin.tsx",

  "$root/apps/mobile/src/auth/dynamic.client.ts",
  "$root/apps/mobile/src/auth/jwt.ts",
  "$root/apps/mobile/src/auth/worldid.placeholder.ts",

  "$root/apps/mobile/src/wallet/index.ts",
  "$root/apps/mobile/src/wallet/adapters/embeddedDynamic.ts",
  "$root/apps/mobile/src/wallet/adapters/mwa.ts",
  "$root/apps/mobile/src/wallet/kit/config.ts",
  "$root/apps/mobile/src/wallet/kit/hooks.ts",

  "$root/apps/mobile/src/chain/solana.ts",
  "$root/apps/mobile/src/chain/spl.ts",
  "$root/apps/mobile/src/chain/anchor/ids.ts",
  "$root/apps/mobile/src/chain/anchor/idl/betting.json",
  "$root/apps/mobile/src/chain/anchor/idl/staking.json",
  "$root/apps/mobile/src/chain/anchor/idl/payouts.json",
  "$root/apps/mobile/src/chain/anchor/idl/governance.json",
  "$root/apps/mobile/src/chain/anchor/idl/vantapicks.json",

  "$root/apps/mobile/src/api/client.ts",
  "$root/apps/mobile/src/api/bets.ts",
  "$root/apps/mobile/src/api/picks.ts",
  "$root/apps/mobile/src/api/frames.ts",
  "$root/apps/mobile/src/api/admin.ts",

  "$root/apps/mobile/src/state/useAuthStore.ts",
  "$root/apps/mobile/src/state/useBettingStore.ts",
  "$root/apps/mobile/src/state/useExecutorStore.ts",
  "$root/apps/mobile/src/state/useAdminStore.ts",

  "$root/apps/mobile/src/components/VantaPicks/PickChip.tsx",
  "$root/apps/mobile/src/components/VantaPicks/PicksList.tsx",
  "$root/apps/mobile/src/components/VantaPicks/PicksFilters.tsx",
  "$root/apps/mobile/src/components/Executor/RequestCard.tsx",
  "$root/apps/mobile/src/components/Executor/CapacityMeter.tsx",
  "$root/apps/mobile/src/components/Frame/ReceiptFrame.tsx",

  "$root/apps/mobile/src/lib/frame.ts",
  "$root/apps/mobile/src/lib/time.ts",
  "$root/apps/mobile/src/lib/format.ts",
  "$root/apps/mobile/src/actions/intents.ts",
  "$root/apps/mobile/src/actions/serverless.placeholder.ts",
  "$root/apps/mobile/src/theme/tailwind.css",
  "$root/apps/mobile/src/theme/tokens.ts",

  "$root/apps/workers/package.json",
  "$root/apps/workers/tsconfig.json",
  "$root/apps/workers/wrangler.toml",
  "$root/apps/workers/src/index.ts",
  "$root/apps/workers/src/routes/auth.verify.ts",
  "$root/apps/workers/src/routes/vanta-picks.ts",
  "$root/apps/workers/src/routes/bets.create.ts",
  "$root/apps/workers/src/routes/bets.accept.ts",
  "$root/apps/workers/src/routes/bets.resolve.ts",
  "$root/apps/workers/src/routes/frames.generate.ts",
  "$root/apps/workers/src/routes/actions.ts",
  "$root/apps/workers/src/routes/admin.ts",
  "$root/apps/workers/src/services/jwt.ts",
  "$root/apps/workers/src/services/d1.ts",
  "$root/apps/workers/src/services/r2.ts",
  "$root/apps/workers/src/services/kv.ts",
  "$root/apps/workers/src/services/durable.ts",
  "$root/apps/workers/src/services/anchor.ts",
  "$root/apps/workers/src/services/price.ts",
  "$root/apps/workers/src/schemas/bets.ts",
  "$root/apps/workers/src/schemas/picks.ts",
  "$root/apps/workers/src/do/betRoom.ts",
  "$root/apps/workers/src/do/executorQueue.ts",

  "$root/programs/anchor/Anchor.toml",
  "$root/programs/anchor/Cargo.toml",
  "$root/programs/anchor/programs/betvanta_core/Cargo.toml",
  "$root/programs/anchor/programs/betvanta_core/src/lib.rs",
  "$root/programs/anchor/programs/betting/Cargo.toml",
  "$root/programs/anchor/programs/betting/src/lib.rs",
  "$root/programs/anchor/programs/staking/Cargo.toml",
  "$root/programs/anchor/programs/staking/src/lib.rs",
  "$root/programs/anchor/programs/payouts/Cargo.toml",
  "$root/programs/anchor/programs/payouts/src/lib.rs",
  "$root/programs/anchor/programs/governance/Cargo.toml",
  "$root/programs/anchor/programs/governance/src/lib.rs",
  "$root/programs/anchor/programs/vantapicks/Cargo.toml",
  "$root/programs/anchor/programs/vantapicks/src/lib.rs",
  "$root/programs/anchor/tests/betting.spec.ts",
  "$root/programs/anchor/tests/staking.spec.ts",
  "$root/programs/anchor/tests/payouts.spec.ts",
  "$root/programs/anchor/scripts/localnet.sh",
  "$root/programs/anchor/scripts/devnet.sh",

  "$root/db/schema.sql",
  "$root/db/seeds/0001_seed.sql",

  "$root/scripts/copy-idls-to-mobile.mjs",
  "$root/scripts/devnet-airdrop.sh",
  "$root/scripts/postinstall.mjs",

  "$root/.github/workflows/mobile-ci.yml",
  "$root/.github/workflows/workers-ci.yml",
  "$root/.github/workflows/anchor-ci.yml"
)

Write-Host "Creating directories..."
foreach ($d in $dirs) {
  New-Item -ItemType Directory -Path $d -Force | Out-Null
  $keep = Join-Path $d ".gitkeep"
  if (-not (Test-Path $keep)) { New-Item -ItemType File -Path $keep -Force | Out-Null }
}

Write-Host "Creating files..."
foreach ($f in $files) {
  $parent = Split-Path $f -Parent
  if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
  New-Item -ItemType File -Path $f -Force | Out-Null
}

Write-Host "Done. Skeleton created at $root"
