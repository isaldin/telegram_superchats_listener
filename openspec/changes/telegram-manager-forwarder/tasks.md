## 1. Project Setup

- [x] 1.1 Initialize Node.js project with TypeScript configuration
- [x] 1.2 Install Grammy.js and required dependencies
- [x] 1.3 Set up environment configuration (bot token, group ID, manager ID, endpoint URL)
- [x] 1.4 Create project structure (src/, config/, types/)

## 2. Bot Core Implementation

- [x] 2.1 Implement bot initialization and connection to supergroup
- [x] 2.2 Add message handler to filter messages by manager user ID
- [x] 2.3 Implement message capture and JSON payload formatting
- [x] 2.4 Add topic/thread identification for messages from topics

## 3. Endpoint Integration

- [x] 3.1 Implement HTTP POST client for endpoint delivery
- [x] 3.2 Add exponential backoff retry logic (3 retries)
- [x] 3.3 Handle endpoint errors and timeouts

## 4. Testing & Validation

- [x] 4.1 Test bot connection to supergroup
- [x] 4.2 Verify manager message filtering works correctly
- [x] 4.3 Test message forwarding to endpoint
- [x] 4.4 Validate retry behavior on endpoint failure

## 5. Deployment

- [x] 5.1 Create start script and entry point
- [x] 5.2 Document environment variables and setup instructions
