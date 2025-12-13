import { v4 as uuidv4 } from 'uuid';
import { AppDataSource, getOrderRepository } from '../database/connection.js';
import { Order as OrderEntity } from '../database/entities/Order.js';
import { Order, OrderStatus, CreateOrderRequest } from '../types/order.js';
import { logger } from '../utils/logger.js';
import { getRedisClient } from '../database/redis.js';

class OrderService {
    private CACHE_TTL = 3600;

    async createOrder(request: CreateOrderRequest): Promise<Order> {
        const orderId = uuidv4();

        const order: Order = {
            id: orderId,
            userId: request.userId,
            tokenIn: request.tokenIn,
            tokenOut: request.tokenOut,
            amount: request.amount,
            status: OrderStatus.PENDING,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const orderRepo = getOrderRepository();
        await orderRepo.save(order);

        const redis = getRedisClient();
        await redis.setEx(`order:${orderId}`, this.CACHE_TTL, JSON.stringify(order));

        logger.info(`Order created: ${orderId}`);
        return order;
    }

    async getOrder(orderId: string): Promise<Order | null> {
        const redis = getRedisClient();

        const cached = await redis.get(`order:${orderId}`);
        if (cached) return JSON.parse(cached);

        const orderRepo = getOrderRepository();
        const order = await orderRepo.findOne({ where: { id: orderId } });

        if (order) {
            await redis.setEx(`order:${orderId}`, this.CACHE_TTL, JSON.stringify(order));
        }

        return order || null;
    }

    async updateOrderStatus(
        orderId: string,
        status: OrderStatus,
        executedPrice?: number,
        txHash?: string,
        errorMessage?: string
    ): Promise<void> {
        const order = await this.getOrder(orderId);
        if (!order) throw new Error(`Order ${orderId} not found`);

        order.status = status;
        order.updatedAt = new Date();
        if (executedPrice) order.executedPrice = executedPrice;
        if (txHash) order.txHash = txHash;
        if (errorMessage) order.errorMessage = errorMessage;

        const orderRepo = getOrderRepository();
        await orderRepo.save(order);

        const redis = getRedisClient();
        await redis.setEx(`order:${orderId}`, this.CACHE_TTL, JSON.stringify(order));

        logger.info(`Order ${orderId} -> ${status}`);
    }

    async updateSelectedDex(orderId: string, dex: 'raydium' | 'meteora'): Promise<void> {
        const order = await this.getOrder(orderId);
        if (!order) throw new Error(`Order ${orderId} not found`);

        order.selectedDex = dex;
        const orderRepo = getOrderRepository();
        await orderRepo.save(order);

        const redis = getRedisClient();
        await redis.setEx(`order:${orderId}`, this.CACHE_TTL, JSON.stringify(order));
    }
}

export const orderService = new OrderService();
