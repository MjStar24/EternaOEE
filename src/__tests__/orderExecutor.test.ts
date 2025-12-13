import { orderExecutor } from '../services/orderExecutor.js';
import { Order, OrderStatus } from '../types/order.js';
import { RoutingDecision } from '../types/dex.js';

describe('Order Executor', () => {
    const mockOrder: Order = {
        id: 'test-exec-1',
        userId: 'user-1',
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amount: 1000,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date()
    };

    const mockRouting: RoutingDecision = {
        selectedDex: 'raydium',
        raydiumQuote: {
            dex: 'raydium',
            inputAmount: 1000,
            outputAmount: 1050,
            price: 105,
            fee: 0.003,
            liquidity: 1000000,
            timestamp: new Date()
        },
        meteoraQuote: {
            dex: 'meteora',
            inputAmount: 1000,
            outputAmount: 1040,
            price: 104,
            fee: 0.002,
            liquidity: 1200000,
            timestamp: new Date()
        },
        priceImprovement: 1.0,
        reason: 'Better price'
    };

    test('should execute order and return valid swap result', async () => {
        const result = await orderExecutor.executeOrder(mockOrder, mockRouting);

        expect(result).toBeDefined();
        expect(result.txHash).toMatch(/^0x[a-f0-9]{64}$/);
        expect(result.executedPrice).toBe(105);
        expect(result.outputAmount).toBe(1050);
        expect(result.dex).toBe('raydium');
        expect(result.timestamp).toBeInstanceOf(Date);
    });
});
