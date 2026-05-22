# AGENTS.md

## What This Repo Is

A **Telegram bot** built with TypeScript that forwards messages from a designated manager in a supergroup to an HTTP endpoint. This repo also contains **OpenSpec workflow configuration** for spec-driven development.

**Tech stack:** TypeScript, Node.js, grammy (Telegram Bot API), axios, vitest
**OpenSpec CLI:** `openspec` (v1.3.1)
**Schema:** `spec-driven` (configured in `openspec/config.yaml`)

## Project Structure

```
src/                 # Source code
  index.ts           # Entry point - starts the bot
  bot.ts             # Bot logic: message filtering & handling
  forwarder.ts       # HTTP forwarding with retry logic
  __tests__/         # Test files (vitest)
    bot.test.ts
    forwarder.test.ts
    config.test.ts
config/              # Configuration module
  index.ts           # Environment-based config (BOT_TOKEN, MANAGER_ID, etc.)
types/               # TypeScript type definitions
  index.ts           # BotConfig, MessagePayload interfaces
dist/                # Compiled JavaScript output (from tsc)
.opencode/           # Custom opencode commands & skills
  commands/          # Slash commands for opencode
    opsx-propose.md
    opsx-apply.md
    opsx-explore.md
    opsx-archive.md
  skills/            # Reusable skills (mirrors commands)
    openspec-propose/SKILL.md
    openspec-apply-change/SKILL.md
    openspec-explore/SKILL.md
    openspec-archive-change/SKILL.md
openspec/            # OpenSpec configuration
  config.yaml        # OpenSpec configuration (schema, context, rules)
  changes/           # Active changes
    archive/         # Completed changes (moved here, not copied)
  specs/             # Main specifications (capability-level specs)
```

## Bot Behavior

1. Listens for messages in supergroups via Telegram Bot API (grammy)
2. Filters messages: only processes messages from `MANAGER_ID` in supergroups
3. Builds a `MessagePayload` with message metadata (id, chat, sender, text, thread)
4. Forwards payload to `ENDPOINT_URL` via HTTP POST with exponential backoff retry
5. Retries on 5xx errors and network failures (max 3 attempts)

## Environment Variables

Required:
- `BOT_TOKEN` - Telegram bot token
- `MANAGER_ID` - Telegram user ID of the manager (numeric)
- `ENDPOINT_URL` - URL to forward messages to

Optional:
- `GROUP_ID` - Target group ID (default: empty string)
- `NODE_ENV` - Environment name (default: 'development')

## Scripts

```bash
npm run build         # Compile TypeScript (tsc)
npm run start         # Run compiled bot (node dist/src/index.js)
npm run dev           # Run with ts-node
npm run watch         # Run with nodemon + ts-node
npm run test          # Run tests once (vitest run)
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
```

## OpenSpec Workflow

1. **Propose** a change: `/opsx-propose <change-name>` or use skill `openspec-propose`
   - Creates `openspec/changes/<name>/` with `.openspec.yaml`
   - Generates artifacts: `proposal.md`, `design.md`, `tasks.md`
2. **Apply** (implement): `/opsx-apply <change-name>` or use skill `openspec-apply-change`
   - Reads tasks from the change, implements them one by one
   - Marks tasks complete: `- [ ]` → `- [x]`
3. **Archive** when done: `/opsx-archive <change-name>` or use skill `openspec-archive-change`
   - Moves `openspec/changes/<name>/` to `openspec/changes/archive/YYYY-MM-DD-<name>/`
   - Optionally syncs delta specs back to `openspec/specs/`

## Key OpenSpec Commands

```bash
# List active changes
openspec list --json

# Check change status and artifacts
openspec status --change "<name>" --json

# Get instructions for an artifact
openspec instructions <artifact-id> --change "<name>" --json

# Get apply instructions (for implementation)
openspec instructions apply --change "<name>" --json

# Create a new change
openspec new change "<name>"

# View interactive dashboard
openspec view

# Validate changes/specs
openspec validate <name>
```

## When to Use Which Skill

| Intent | Command | Skill |
|--------|---------|-------|
| Start new change | `/opsx-propose` | `openspec-propose` |
| Implement tasks | `/opsx-apply` | `openspec-apply-change` |
| Think/explore (no code) | `/opsx-explore` | `openspec-explore` |
| Finish and archive | `/opsx-archive` | `openspec-archive-change` |

## Important Conventions

- **Change names**: Use kebab-case (e.g., `add-user-auth`)
- **Artifacts**: The spec-driven schema expects `proposal.md`, `design.md`, `tasks.md`
- **Context files**: When applying, always read the `contextFiles` from `openspec instructions apply --json`—don't assume filenames
- **Task tracking**: Mark tasks complete immediately after finishing each one
- **Archive naming**: Uses `YYYY-MM-DD-<change-name>` format; fails if target exists
- **Do NOT copy `<context>`, `<rules>`, or `<project_context>` blocks into artifact files**—these are constraints for the agent, not content

## Gotchas

- **Explore mode is thinking-only**—never write code or implement features during `/opsx-explore`. If the user asks to implement, tell them to exit explore and create a proposal first.
- **Always prompt for change selection** if ambiguous—never guess or auto-select when multiple changes exist.
- **Check for incomplete artifacts/tasks before archiving**—warn but don't block if the user confirms.
- **Delta specs**: If `openspec/changes/<name>/specs/` exists, assess sync state with `openspec/specs/<capability>/spec.md` before archiving.
- Bot tests mock `config` module and axios—reset mocks between tests.
