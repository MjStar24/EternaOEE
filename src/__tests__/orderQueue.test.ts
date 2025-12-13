import { orderQueue, enqueueOrder } from '../queue/orderQueue.js';
import { Order, OrderStatus } from '../types/order.js';

describe('Order Queue', () => {
    const mockOrder: Order = {
        id: 'test-queue-1',
        userId: 'user-1',
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amount: 1000,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date()
    };

    test('should enqueue order', async () => {
        const job = await enqueueOrder(mockOrder);
        expect(job.id).toBe(mockOrder.id);
    });
});
