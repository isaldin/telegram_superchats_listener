## Why

Need a dedicated Telegram bot to monitor a manager's messages in a large supergroup and forward them to an external endpoint for processing, enabling automated workflow triggers and integrations.

## What Changes

- Create a new Telegram bot using TypeScript and Grammy.js framework
- Implement bot connection to a supergroup with topics support
- Add message filtering to capture only messages from a specific manager user
- Build message forwarding/transmission to a configurable HTTP endpoint
- Add environment configuration for bot token, group ID, manager ID, and endpoint URL
- Include error handling and retry logic for endpoint delivery failures

## Capabilities

### New Capabilities
- `telegram-bot-forwarder`: Message capture and forwarding from Telegram supergroup to external endpoint

### Modified Capabilities
<!-- No existing capabilities modified -->

## Impact

- New bot service component
- External HTTP dependency (target endpoint)
- Telegram Bot API dependency via Grammy.js
- Requires environment variables for configuration
