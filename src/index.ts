import 'reflect-metadata';
import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import fastifyCors from '@fastify/cors';
import { initDatabase } from './database/connection.js';
import { initRedis } from './database/redis.js';
import { registerOrderRoutes } from './routes/orders.js';
import { connectionManager } from './websocket/connectionManager.js';
import { logger } from './utils/logger.js';
import config from './config/env.js';

const start = async () => {
    const fastify = Fastify({ logger: false, bodyLimit: 1024 * 1024 });

    try {
        logger.info('Initializing OEE...');
        await initDatabase();
        await initRedis();

        fastify.register(fastifyCors, { origin: true, credentials: true });
        fastify.register(fastifyWebsocket);

        await registerOrderRoutes(fastify);

        fastify.get('/health', async () => ({
            status: 'ok',
            service: 'Order Execution Engine',
            timestamp: new Date().toISOString(),
            uptime: process.uptime()
        }));

        fastify.get('/', async () => ({
            name: 'Order Execution Engine API',
            version: '1.0.0',
            status: 'running',
            endpoints: {
                create: 'POST /api/orders/execute',
                get: 'GET /api/orders/:orderId',
                stats: 'GET /api/queue/stats'
            }
        }));

        const signals = ['SIGINT', 'SIGTERM'];
        signals.forEach(signal => {
            process.on(signal, async () => {
                logger.info(`Shutting down...`);
                connectionManager.closeAll();
                await fastify.close();
                process.exit(0);
            });
        });

        await fastify.listen({ port: config.PORT, host: '0.0.0.0' });
        logger.info(`Server running on PORT ${config.PORT}`);

    } catch (error: any) {
        logger.error({ err: error }, 'Start error');
        process.exit(1);
    }
};

start().catch((error: any) => {
    console.error('Fatal:', error);
    process.exit(1);
});
