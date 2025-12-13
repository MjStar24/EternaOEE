import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import { orderService } from '../services/orderService.js';
import { enqueueOrder, orderQueue } from '../queue/orderQueue.js';
import { statusBroadcaster } from '../websocket/broadcaster.js';
import { connectionManager } from '../websocket/connectionManager.js';
import { CreateOrderRequest, OrderStatus } from '../types/order.js';
import { logger } from '../utils/logger.js';

export async function registerOrderRoutes(fastify: FastifyInstance) {

    fastify.post<{ Body: CreateOrderRequest }>(
        '/api/orders/execute',
        async (request: FastifyRequest<{ Body: CreateOrderRequest }>, reply: FastifyReply) => {
            try {
                const { tokenIn, tokenOut, amount, userId } = request.body;

                if (!tokenIn || !tokenOut || !amount || !userId) {
                    return reply.code(400).send({ error: 'Missing required fields' });
                }

                if (amount <= 0) {
                    return reply.code(400).send({ error: 'Amount must be positive' });
                }

                const order = await orderService.createOrder({ tokenIn, tokenOut, amount, userId });
                await enqueueOrder(order);

                return reply.code(202).send({
                    success: true,
                    orderId: order.id,
                    status: order.status,
                    websocketUrl: `/ws/orders/${order.id}`,
                    createdAt: order.createdAt
                });

            } catch (error: any) {
                logger.error({ err: error }, 'Order creation error');
                return reply.code(500).send({ error: 'Failed to create order' });
            }
        }
    );

    fastify.get<{ Params: { orderId: string } }>(
        '/api/orders/:orderId',
        async (request, reply) => {
            try {
                const order = await orderService.getOrder(request.params.orderId);
                if (!order) return reply.code(404).send({ error: 'Order not found' });
                return reply.send({ success: true, order });
            } catch (error: any) {
                logger.error({ err: error }, 'Get order error');
                return reply.code(500).send({ error: 'Failed to fetch order' });
            }
        }
    );

    fastify.get('/api/queue/stats', async (request, reply) => {
        try {
            const counts = await orderQueue.getJobCounts();
            return reply.send({ success: true, queue: counts, timestamp: new Date().toISOString() });
        } catch (error: any) {
            logger.error({ err: error }, 'Queue stats error');
            return reply.code(500).send({ error: 'Failed to fetch stats' });
        }
    });

    fastify.get<{ Params: { orderId: string } }>(
        '/ws/orders/:orderId',
        { websocket: true },
        async (socket, request) => {
            const { orderId } = request.params;
            const clientId = uuidv4();

            try {
                const order = await orderService.getOrder(orderId);
                if (!order) {
                    socket.send(JSON.stringify({ error: 'Order not found' }));
                    socket.close(1008, 'Not found');
                    return;
                }

                connectionManager.addConnection(clientId, orderId, socket);

                socket.send(JSON.stringify({
                    type: 'order_status',
                    orderId,
                    status: order.status,
                    data: order,
                    timestamp: new Date().toISOString()
                }));

                const unsubscribe = statusBroadcaster.subscribe(orderId, (data) => {
                    if (socket.readyState === 1) socket.send(data);
                });

                socket.on('close', () => {
                    unsubscribe();
                    connectionManager.removeConnection(clientId);
                });

                socket.on('error', (error: any) => {
                    logger.error({ err: error }, 'WS error');
                    unsubscribe();
                    connectionManager.removeConnection(clientId);
                });

            } catch (error: any) {
                logger.error({ err: error }, 'WS error');
                try { socket.close(1011, 'Error'); } catch { }
            }
        }
    );
}
