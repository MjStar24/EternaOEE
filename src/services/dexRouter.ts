import { Order } from '../types/order.js';
import { DexQuote, RoutingDecision } from '../types/dex.js';
import { logger } from '../utils/logger.js';

class DexRouter {
    private basePrice = 100;

    async getRaydiumQuote(order: Order): Promise<DexQuote> {
        await this.sleep(200);
        const variance = 0.98 + Math.random() * 0.04;
        const outputAmount = (order.amount / this.basePrice) * variance;

        return {
            dex: 'raydium',
            inputAmount: order.amount,
            outputAmount,
            price: this.basePrice * variance,
            fee: 0.003,
            liquidity: 1000000,
            timestamp: new Date()
        };
    }

    async getMeteorQuote(order: Order): Promise<DexQuote> {
        await this.sleep(200);
        const variance = 0.97 + Math.random() * 0.05;
        const outputAmount = (order.amount / this.basePrice) * variance;

        return {
            dex: 'meteora',
            inputAmount: order.amount,
            outputAmount,
            price: this.basePrice * variance,
            fee: 0.002,
            liquidity: 1200000,
            timestamp: new Date()
        };
    }

    async routeOrder(order: Order): Promise<RoutingDecision> {
        logger.info(`Routing ${order.id}`);

        const [raydiumQuote, meteoraQuote] = await Promise.all([
            this.getRaydiumQuote(order),
            this.getMeteorQuote(order)
        ]);

        const raydiumEff = raydiumQuote.price * (1 + raydiumQuote.fee);
        const meteoraEff = meteoraQuote.price * (1 + meteoraQuote.fee);

        const selectedDex = raydiumEff > meteoraEff ? 'raydium' : 'meteora';
        const bestPrice = Math.max(raydiumEff, meteoraEff);
        const worstPrice = Math.min(raydiumEff, meteoraEff);
        const priceImprovement = ((bestPrice - worstPrice) / bestPrice) * 100;

        return { selectedDex, raydiumQuote, meteoraQuote, priceImprovement, reason: `${selectedDex} better` };
    }

    private sleep(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

export const dexRouter = new DexRouter();
