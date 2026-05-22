## Context

Building a Telegram bot service using TypeScript and Grammy.js to monitor messages from a specific manager in a supergroup and forward them to an external HTTP endpoint. The bot operates in a single supergroup environment with topic support.

## Goals / Non-Goals

**Goals:**
- Connect to a Telegram supergroup using Grammy.js bot framework
- Filter incoming messages to capture only those from a designated manager user
- Forward captured messages to a configurable HTTP endpoint
- Support topic threads within the supergroup
- Handle errors and retry failed deliveries

**Non-Goals:**
- Multi-group support (single supergroup only)
- Message persistence or queueing beyond simple retry
- Authentication/authorization on the endpoint (pass-through only)
- Bot commands or interactive features

## Decisions

- **Grammy.js over Telegraf**: Grammy offers better TypeScript support and modern API
- **Webhook over polling**: More reliable for production, requires HTTPS endpoint
- **Environment-based config**: Bot token, group ID, manager ID, and endpoint URL via env vars
- **JSON payload**: Forward message content as structured JSON to the endpoint
- **Simple retry with backoff**: 3 retries with exponential backoff for endpoint failures

## Risks / Trade-offs

- [Rate limiting] → Grammy's built-in retry handler + conservative polling interval
- [Endpoint downtime] → Exponential backoff, messages may be lost if endpoint persistently down
- [Bot permissions] → Requires admin rights in supergroup to read all messages
