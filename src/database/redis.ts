import { createClient } from 'redis';
import config from '../config/env.js';
import { logger } from '../utils/logger.js';

let client: any = null;

export const initRedis = async () => {
    try {
        client = createClient({
            password: config.REDIS.PASSWORD,
            socket: {
                host: config.REDIS.HOST,
                port: config.REDIS.PORT,
                reconnectStrategy: (retries: number) => Math.min(retries * 50, 500)
            }
        });

        client.on('error', (err: any) => logger.error({ err }, 'Redis error'));
        client.on('connect', () => logger.info('Redis connected'));

        await client.connect();
        return client;
    } catch (error: any) {
        logger.error({ err: error }, 'Redis init error');
        throw error;
    }
};

export const getRedisClient = () => {
    if (!client) throw new Error('Redis not initialized');
    return client;
};

export const closeRedis = async () => {
    if (client) await client.quit();
};
