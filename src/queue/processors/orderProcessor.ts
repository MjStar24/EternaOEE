import { Job } from 'bullmq';
import { Order, OrderStatus } from '../../types/order.js';
import { orderService } from '../../services/orderService.js';
import { dexRouter } from '../../services/dexRouter.js';
import { orderExecutor } from '../../services/orderExecutor.js';
import { statusBroadcaster } from '../../websocket/broadcaster.js';
import { logger } from '../../utils/logger.js';

export const processOrder = async (order: Order, job: Job): Promise<void> => {
    try {
        // ROUTING
        logger.info(`[${order.id}] Routing...`);
        await orderService.updateOrderStatus(order.id, OrderStatus.ROUTING);
        statusBroadcaster.broadcast(order.id, OrderStatus.ROUTING);
        await job.updateProgress(25);

        const routingDecision = await dexRouter.routeOrder(order);
        await orderService.updateSelectedDex(order.id, routingDecision.selectedDex);

        // BUILDING
        logger.info(`[${order.id}] Building...`);
        await orderService.updateOrderStatus(order.id, OrderStatus.BUILDING);
        statusBroadcaster.broadcast(order.id, OrderStatus.BUILDING, {
            selectedDex: routingDecision.selectedDex,
            priceImprovement: routingDecision.priceImprovement
        });
        await job.updateProgress(50);

        // EXECUTE
        logger.info(`[${order.id}] Executing...`);
        const result = await orderExecutor.executeOrder(order, routingDecision);
        await job.updateProgress(75);

        // SUBMITTED
        logger.info(`[${order.id}] Submitted...`);
        await orderService.updateOrderStatus(
            order.id,
            OrderStatus.SUBMITTED,
            result.executedPrice,
            result.txHash
        );
        statusBroadcaster.broadcast(order.id, OrderStatus.SUBMITTED, {
            txHash: result.txHash
        });
        await job.updateProgress(90);

        // WAIT
        await new Promise(resolve => setTimeout(resolve, 2000));

        // CONFIRMED
        logger.info(`[${order.id}] Confirmed!`);
        await orderService.updateOrderStatus(
            order.id,
            OrderStatus.CONFIRMED,
            result.executedPrice,
            result.txHash
        );
        statusBroadcaster.broadcast(order.id, OrderStatus.CONFIRMED, {
            txHash: result.txHash,
            executedPrice: result.executedPrice,
            outputAmount: result.outputAmount
        });
        await job.updateProgress(100);

    } catch (error: any) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        logger.error(`[${order.id}] Failed: ${msg}`);

        await orderService.updateOrderStatus(order.id, OrderStatus.FAILED, undefined, undefined, msg);
        statusBroadcaster.broadcast(order.id, OrderStatus.FAILED, { error: msg });
        throw error;
    }
};
