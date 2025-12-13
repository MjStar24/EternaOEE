import { dexRouter } from '../services/dexRouter.js';
import { Order, OrderStatus } from '../types/order.js';

describe('DEX Router', () => {
    const mockOrder: Order = {
        id: 'test-1',
        userId: 'user-1',
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amount: 1000,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date()
    };

    test('should route to best DEX', async () => {
        const decision = await dexRouter.routeOrder(mockOrder);
        expect(['raydium', 'meteora']).toContain(decision.selectedDex);
        expect(decision.priceImprovement).toBeGreaterThanOrEqual(0);
    });
});
