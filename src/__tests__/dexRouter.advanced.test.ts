import { dexRouter } from '../services/dexRouter.js';
import { Order, OrderStatus } from '../types/order.js';

describe('DEX Router Advanced', () => {
    const mockOrder: Order = {
        id: 'test-adv-1',
        userId: 'user-1',
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amount: 1000,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date()
    };

    // Mock Math.random to ensure deterministic behavior
    const originalRandom = Math.random;

    afterEach(() => {
        Math.random = originalRandom;
    });

    test('should favor Raydium when random variance favors it', async () => {
        // Force Raydium to have better price (higher variance)
        // Raydium variance = 0.98 + random * 0.04
        // Meteora variance = 0.97 + random * 0.05

        // Let's mock random to return 0.9 for Raydium call and 0.1 for Meteora call
        // But Math.random is called inside the methods.
        // We can spy on the methods or mock Math.random.
        // Since the methods run in parallel, mocking Math.random sequence is tricky.
        // Better to spy on getRaydiumQuote and getMeteorQuote if we want to control exact outputs.
        // However, let's try to control Math.random if possible or just check the logic.

        // Alternative: Mock the getRaydiumQuote and getMeteorQuote methods directly
        // to return fixed values for testing the routing logic itself.

        const raydiumSpy = jest.spyOn(dexRouter, 'getRaydiumQuote').mockResolvedValue({
            dex: 'raydium',
            inputAmount: 1000,
            outputAmount: 1050,
            price: 105,
            fee: 0.003,
            liquidity: 1000000,
            timestamp: new Date()
        });

        const meteoraSpy = jest.spyOn(dexRouter, 'getMeteorQuote').mockResolvedValue({
            dex: 'meteora',
            inputAmount: 1000,
            outputAmount: 1040,
            price: 104,
            fee: 0.002,
            liquidity: 1200000,
            timestamp: new Date()
        });

        const decision = await dexRouter.routeOrder(mockOrder);

        // Raydium Eff: 105 * 1.003 = 105.315
        // Meteora Eff: 104 * 1.002 = 104.208

        expect(decision.selectedDex).toBe('raydium');
        expect(decision.priceImprovement).toBeCloseTo(((105.315 - 104.208) / 105.315) * 100, 2);

        raydiumSpy.mockRestore();
        meteoraSpy.mockRestore();
    });

    test('should favor Meteora when it offers better effective price', async () => {
        const raydiumSpy = jest.spyOn(dexRouter, 'getRaydiumQuote').mockResolvedValue({
            dex: 'raydium',
            inputAmount: 1000,
            outputAmount: 1000,
            price: 100,
            fee: 0.003,
            liquidity: 1000000,
            timestamp: new Date()
        });

        const meteoraSpy = jest.spyOn(dexRouter, 'getMeteorQuote').mockResolvedValue({
            dex: 'meteora',
            inputAmount: 1000,
            outputAmount: 1020,
            price: 102,
            fee: 0.002,
            liquidity: 1200000,
            timestamp: new Date()
        });

        const decision = await dexRouter.routeOrder(mockOrder);

        // Raydium Eff: 100 * 1.003 = 100.3
        // Meteora Eff: 102 * 1.002 = 102.204

        expect(decision.selectedDex).toBe('meteora');

        raydiumSpy.mockRestore();
        meteoraSpy.mockRestore();
    });
});
