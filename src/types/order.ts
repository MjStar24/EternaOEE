export enum OrderStatus {
    PENDING = 'pending',
    ROUTING = 'routing',
    BUILDING = 'building',
    SUBMITTED = 'submitted',
    CONFIRMED = 'confirmed',
    FAILED = 'failed'
}

export interface CreateOrderRequest {
    tokenIn: string;
    tokenOut: string;
    amount: number;
    slippageTolerance?: number;
    userId: string;
}

export interface Order {
    id: string;
    userId: string;
    tokenIn: string;
    tokenOut: string;
    amount: number;
    status: OrderStatus;
    selectedDex?: 'raydium' | 'meteora';
    executedPrice?: number;
    txHash?: string;
    errorMessage?: string;
    createdAt: Date;
    updatedAt: Date;
}
