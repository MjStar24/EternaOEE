export interface DexQuote {
    dex: 'raydium' | 'meteora';
    inputAmount: number;
    outputAmount: number;
    price: number;
    fee: number;
    liquidity: number;
    timestamp: Date;
}

export interface RoutingDecision {
    selectedDex: 'raydium' | 'meteora';
    raydiumQuote: DexQuote;
    meteoraQuote: DexQuote;
    priceImprovement: number;
    reason: string;
}

export interface SwapResult {
    txHash: string;
    executedPrice: number;
    inputAmount: number;
    outputAmount: number;
    dex: string;
    timestamp: Date;
}
