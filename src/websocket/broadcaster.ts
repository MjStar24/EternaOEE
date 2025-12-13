import { OrderStatus } from '../types/order.js';
import { logger } from '../utils/logger.js';

interface SubscribedClient {
    orderId: string;
    send: (data: string) => void;
}

class StatusBroadcaster {
    private subscribers: Map<string, Set<SubscribedClient>> = new Map();

    subscribe(orderId: string, send: (data: string) => void) {
        if (!this.subscribers.has(orderId)) {
            this.subscribers.set(orderId, new Set());
        }

        const client: SubscribedClient = { orderId, send };
        this.subscribers.get(orderId)!.add(client);
        logger.info(`Client subscribed: ${orderId}`);

        return () => {
            this.subscribers.get(orderId)?.delete(client);
            if (this.subscribers.get(orderId)?.size === 0) {
                this.subscribers.delete(orderId);
            }
            logger.info(`🔌 Client unsubscribed: ${orderId}`);
        };
    }

    broadcast(orderId: string, status: OrderStatus, data?: any) {
        const clients = this.subscribers.get(orderId);
        if (!clients) return;

        const message = JSON.stringify({
            orderId,
            status,
            timestamp: new Date().toISOString(),
            data: data || {}
        });

        clients.forEach(client => {
            try {
                client.send(message);
            } catch (error) {
                logger.error({ err: error }, 'Send failed');
            }
        });
    }
}

export const statusBroadcaster = new StatusBroadcaster();
