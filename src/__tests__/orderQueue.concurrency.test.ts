import { orderQueue, enqueueOrder } from '../queue/orderQueue.js';
import { Order, OrderStatus } from '../types/order.js';

// Mock BullMQ
jest.mock('bullmq', () => {
    return {
        Queue: jest.fn().mockImplementation(() => ({
            add: jest.fn().mockResolvedValue({ id: 'mock-job-id' }),
            close: jest.fn().mockResolvedValue(undefined),
        })),
        Worker: jest.fn().mockImplementation(() => ({
            close: jest.fn().mockResolvedValue(undefined),
        })),
        QueueEvents: jest.fn().mockImplementation(() => ({
            on: jest.fn(),
            close: jest.fn().mockResolvedValue(undefined),
        })),
    };
});

describe('Order Queue Concurrency', () => {
    const createOrder = (id: string): Order => ({
        id,
        userId: 'user-1',
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amount: 1000,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date()
    });

    test('should handle multiple concurrent order enqueues', async () => {
        const orders = Array.from({ length: 10 }, (_, i) => createOrder(`order-${i}`));

        const results = await Promise.all(orders.map(order => enqueueOrder(order)));

        expect(results).toHaveLength(10);
        results.forEach(job => {
            expect(job).toBeDefined();
        });

        // Verify add was called 10 times
        expect(orderQueue.add).toHaveBeenCalledTimes(10);
    });
});
