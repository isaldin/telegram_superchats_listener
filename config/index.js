"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
function requireEnv(key) {
    const value = process.env[key];
    if (!value) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}
exports.config = {
    botToken: requireEnv('BOT_TOKEN'),
    groupId: process.env.GROUP_ID || '',
    managerId: parseInt(requireEnv('MANAGER_ID'), 10),
    endpointUrl: requireEnv('ENDPOINT_URL'),
    nodeEnv: process.env.NODE_ENV || 'development',
};
if (isNaN(exports.config.managerId)) {
    throw new Error('MANAGER_ID must be a valid number');
}
//# sourceMappingURL=index.js.map