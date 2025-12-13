import { WebSocket } from '@fastify/websocket';
import { logger } from '../utils/logger.js';

interface ClientConnection {
    id: string;
    orderId: string;
    socket: WebSocket;
    connectedAt: Date;
}

class ConnectionManager {
    private connections: Map<string, ClientConnection> = new Map();

    addConnection(clientId: string, orderId: string, socket: WebSocket): void {
        this.connections.set(clientId, { id: clientId, orderId, socket, connectedAt: new Date() });
        logger.info(`Connection: ${clientId}`);
    }

    removeConnection(clientId: string): void {
        const connection = this.connections.get(clientId);
        if (connection) {
            try { connection.socket.close(); } catch { }
            this.connections.delete(clientId);
            logger.info(`Disconnection: ${clientId}`);
        }
    }

    closeAll(): void {
        this.connections.forEach(connection => {
            try { connection.socket.close(); } catch { }
        });
        this.connections.clear();
    }
}

export const connectionManager = new ConnectionManager();
