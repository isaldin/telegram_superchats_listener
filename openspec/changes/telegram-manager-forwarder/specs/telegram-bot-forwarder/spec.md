## ADDED Requirements

### Requirement: Bot connects to supergroup
The bot SHALL connect to a specified Telegram supergroup and be able to receive messages from it.

#### Scenario: Successful connection
- **WHEN** the bot starts with a valid bot token and group ID
- **THEN** it connects to the specified supergroup and begins listening for messages

### Requirement: Bot filters manager messages
The bot SHALL only process messages sent by the configured manager user and ignore all other messages.

#### Scenario: Manager message received
- **WHEN** a message is sent by the configured manager user in the supergroup
- **THEN** the bot captures the message for forwarding

#### Scenario: Non-manager message received
- **WHEN** a message is sent by any user other than the configured manager
- **THEN** the bot ignores the message and takes no action

### Requirement: Bot forwards messages to endpoint
The bot SHALL forward captured manager messages to the configured HTTP endpoint as JSON payload.

#### Scenario: Successful forwarding
- **WHEN** a manager message is captured
- **THEN** the bot sends a POST request to the configured endpoint with the message content

#### Scenario: Endpoint delivery failure
- **WHEN** the endpoint returns an error or is unreachable
- **THEN** the bot retries delivery up to 3 times with exponential backoff before dropping the message

### Requirement: Bot supports topic threads
The bot SHALL correctly identify and include topic thread information when forwarding messages from topics within the supergroup.

#### Scenario: Message from topic thread
- **WHEN** a manager sends a message in a topic thread
- **THEN** the forwarded payload includes the topic/thread identifier along with message content
