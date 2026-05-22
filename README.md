# Telegram Manager Forwarder Bot

A Telegram bot that monitors messages from a designated manager in a supergroup and forwards them to an external HTTP endpoint.

## Features

- Connects to a Telegram supergroup and listens for messages
- Filters messages to capture only those from a specific manager user
- Forwards captured messages as JSON to a configurable HTTP endpoint
- Supports topic threads within supergroups
- Exponential backoff retry logic (3 retries) for endpoint failures
- Graceful shutdown handling
- Production-ready Docker setup with healthchecks

## Prerequisites

- Node.js 22+ (for local development)
- Docker + Docker Compose (for production deployment)
- Telegram Bot Token (from [@BotFather](https://t.me/botfather))
- A Telegram supergroup with topics enabled

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
BOT_TOKEN=your_bot_token_here          # Telegram bot token from @BotFather
GROUP_ID=your_supergroup_id_here       # Target supergroup ID (with -100 prefix)
MANAGER_ID=manager_telegram_user_id    # Telegram user ID of the manager
ENDPOINT_URL=https://your-endpoint.com # HTTP endpoint to forward messages to
NODE_ENV=production                    # Environment (development/production)
```

### Finding IDs

- **Bot Token**: Get from [@BotFather](https://t.me/botfather)
- **Group ID**: Add the bot to the group, send a message, then check `https://api.telegram.org/bot<TOKEN>/getUpdates`
- **User ID**: Forward a message from the user to [@userinfobot](https://t.me/userinfobot)

## Project Structure

```
.
├── src/
│   ├── index.ts              # Entry point
│   ├── bot.ts                # Bot initialization and message handlers
│   ├── forwarder.ts          # HTTP client with retry logic
│   └── __tests__/            # Test suite
│       ├── bot.test.ts
│       ├── config.test.ts
│       └── forwarder.test.ts
├── config/
│   └── index.ts              # Environment configuration
├── types/
│   └── index.ts              # TypeScript type definitions
├── .env.example              # Environment variables template
├── .dockerignore             # Docker build exclusions
├── docker-compose.yml        # Docker Compose configuration
├── Dockerfile                # Multi-stage Docker build
├── tsconfig.json             # TypeScript configuration
├── vitest.config.ts          # Test configuration
└── package.json              # Project dependencies
```

## Development

### Local Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Run in watch mode (auto-restart on changes)
npm run watch
```

### Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Production Deployment

### Docker (Recommended)

```bash
# 1. Copy and configure environment
cp .env.example .env
# Edit .env with your values

# 2. Build and start
docker compose up -d --build

# 3. Check logs
docker compose logs -f

# 4. Stop
docker compose down
```

### Manual Build

```bash
npm ci
npm run build
npm start
```

## Docker Features

- **Multi-stage build**: Separates build dependencies from production image
- **Non-root user**: Runs as `nodejs` user (UID 1001)
- **Healthcheck**: Verifies process is running every 30 seconds
- **Log rotation**: Limits logs to 10MB × 3 files
- **Restart policy**: `unless-stopped` for automatic recovery
- **Minimal image**: ~70MB based on `node:22-alpine`

## Message Payload Format

Messages are forwarded as JSON with the following structure:

```json
{
  "messageId": 123,
  "chatId": -1001234567890,
  "chatTitle": "My Supergroup",
  "from": {
    "id": 987654321,
    "username": "manager",
    "firstName": "John",
    "lastName": "Doe"
  },
  "text": "Hello from the manager",
  "date": 1716384000,
  "threadId": 5
}
```

## Bot Permissions

The bot must be added to the supergroup with the following permissions:
- Read messages

## Error Handling

- **Endpoint failures**: Retries up to 3 times with exponential backoff (1s, 2s, 4s)
- **Retryable errors**: 5xx status codes, timeouts, connection refused
- **Non-retryable errors**: 4xx client errors, TypeError, RangeError, SyntaxError
- **Missing env vars**: Throws on startup with clear error message

## License

ISC
