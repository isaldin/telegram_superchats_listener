export interface BotConfig {
    botToken: string;
    groupId: string | number;
    managerId: number;
    endpointUrl: string;
    nodeEnv: string;
}
export interface MessagePayload {
    messageId: number;
    chatId: number;
    chatTitle?: string;
    from: {
        id: number;
        username?: string;
        firstName?: string;
        lastName?: string;
    };
    text?: string;
    date: number;
    threadId?: number;
    topicName?: string;
}
//# sourceMappingURL=index.d.ts.map