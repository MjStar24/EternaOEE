import pino from 'pino';
import config from '../config/env.js';

const transport = config.NODE_ENV === 'development'
    ? {
        target: 'pino-pretty',
        options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname'
        }
    }
    : undefined;

export const logger = pino(
    { level: config.LOG_LEVEL || 'info', timestamp: pino.stdTimeFunctions.isoTime },
    transport ? pino.transport(transport) : undefined
);

process.on('uncaughtException', (error) => {
    logger.error({ error }, 'Uncaught exception');
    process.exit(1);
});

process.on('unhandledRejection', (reason) => {
    logger.error({ reason }, 'Unhandled rejection');
});
