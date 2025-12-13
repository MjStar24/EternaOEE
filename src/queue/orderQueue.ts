import { Queue, Worker, QueueEvents } from 'bullmq';
import { Order } from '../types/order.js';
import { processOrder } from './processors/orderProcessor.js';
import config from '../config/env.js';
import { logger } from '../utils/logger.js';

const connection = {
    host: config.REDIS.HOST,
    port: config.REDIS.PORT,
    password: config.REDIS.PASSWORD
};

export const orderQueue = new Queue<Order>('orders', { connection });

export const orderWorker = new Worker<Order>(
    'orders',
    async (job) => {
        try {
            logger.info(`⚙️  Processing ${job.id}`);
            await processOrder(job.data, job);
            return { success: true };
        } catch (error) {
            logger.error({ err: error }, `❌ Job failed: ${job.id}`);
            throw error;
        }
    },
    {
        connection,
        concurrency: config.QUEUE.MAX_CONCURRENT,
        maxStalledCount: 2,
        stalledInterval: 30000,
        lockDuration: config.QUEUE.TIMEOUT_MS,
        lockRenewTime: 15000
    }
);

const queueEvents = new QueueEvents('orders', { connection });

queueEvents.on('completed', ({ jobId }) => {
    logger.info(`Completed: ${jobId}`);
});

queueEvents.on('failed', ({ jobId, failedReason }) => {
    logger.error(`Failed: ${jobId} - ${failedReason}`);
});

export const enqueueOrder = async (order: Order) => {
    const job = await orderQueue.add(order.id, order, {
        attempts: config.QUEUE.RETRY_ATTEMPTS,
        backoff: { type: 'exponential', delay: config.QUEUE.RETRY_DELAY_MS },
        jobId: order.id
    });
    logger.info(`Order enqueued: ${order.id}`);
    return job;
};

export const closeQueue = async () => {
    await orderQueue.close();
    await orderWorker.close();
    await queueEvents.close();
};
