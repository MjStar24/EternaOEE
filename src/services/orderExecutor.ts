import { Order } from '../types/order.js';
import { RoutingDecision, SwapResult } from '../types/dex.js';
import { logger } from '../utils/logger.js';

class OrderExecutor {
    async executeOrder(order: Order, routing: RoutingDecision): Promise<SwapResult> {
        logger.info(`Executing on ${routing.selectedDex}`);

        const quote = routing.selectedDex === 'raydium' ? routing.raydiumQuote : routing.meteoraQuote;
        await this.sleep(2000 + Math.random() * 1000);

        const txHash = '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');

        return {
            txHash,
            executedPrice: quote.price,
            inputAmount: order.amount,
            outputAmount: quote.outputAmount,
            dex: routing.selectedDex,
            timestamp: new Date()
        };
    }

    private sleep(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

export const orderExecutor = new OrderExecutor();
