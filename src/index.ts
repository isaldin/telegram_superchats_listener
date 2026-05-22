import { createBot } from './bot';

async function main() {
  const bot = createBot();

  console.log('[Bot] Starting...');
  
  bot.start({
    onStart: (botInfo) => {
      console.log(`[Bot] Started as @${botInfo.username}`);
    },
  });

  process.once('SIGINT', () => {
    console.log('\n[Bot] Shutting down...');
    bot.stop();
  });

  process.once('SIGTERM', () => {
    console.log('\n[Bot] Shutting down...');
    bot.stop();
  });
}

main().catch((error) => {
  console.error('[Bot] Fatal error:', error);
  process.exit(1);
});
