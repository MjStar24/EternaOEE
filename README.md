# Order Execution Engine

A high-performance, asynchronous order processing engine built with **Node.js**, **Fastify**, **BullMQ**, and **Redis**. It demonstrates a scalable architecture for handling complex workflows like DEX routing and blockchain transaction simulation without blocking the main API.

---

## Architecture

The system decouples **ingestion** (API) from **execution** (Worker) to ensure low latency and high throughput.

```mermaid
sequenceDiagram
    participant U as User
    participant A as API
    participant D as DB/Redis
    participant W as Worker
    participant B as Broadcaster

    U->>A: POST /execute
    A->>D: Persist (Pending)
    A->>D: Enqueue Job
    A-->>U: 202 Accepted

    par Async Processing
        D->>W: Process Job
        W->>W: Routing & Execution
        W-->>B: Status Updates
        B-->>U: WebSocket Event
        W->>D: Update Final State
    end
```

### Visual Flow (ASCII)
```text
[ User ]
   |
   | (1) POST /execute
   v
[ API Server ]  ----(2) Save & Queue---->  [ DB / Redis ]
   |                                            |
   | (3) 202 Accepted                           | (4) Async Job
   v                                            v
[ User ]                                   [ Worker ]
   ^                                            |
   |                                       (5) Route & Execute
   |                                            |
   | (7) WebSocket Update                       v
[ Broadcaster ] <----(6) Emit Event-------- [ Worker ]
```

### Core Layers

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **API** | Fastify | validation, ingestion, immediate response (<50ms). |
| **Queue** | BullMQ | reliability, retries, concurrency control. |
| **Data** | Postgres + Redis | "Write-Through" caching for speed and persistence. |
| **Real-time** | WebSockets | Push-based feedback loop (no polling). |

---

## Project Structure

```text
src/
├── database/   # TypeORM entities & Redis connection
├── queue/      # BullMQ worker & processors
├── routes/     # Fastify API endpoints
├── services/   # Business logic (OrderService, DexRouter)
├── websocket/  # Real-time connection manager
└── index.ts    # Entry point
```

---

## Quick Start

### Prerequisites
*   Node.js v18+
*   Docker (for Redis & Postgres)

### Installation

```bash

npm install

cp .env.example .env

docker-compose up -d

npm run dev
```

### Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | Server port |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `REDIS_HOST` | `localhost` | Redis host |
| `MAX_CONCURRENT_ORDERS`| `10` | Parallel job processing limit |

---

## API Reference

### 1. Create Order
**POST** `/api/orders/execute`

**Body**:
```json
{
  "userId": "user_123",
  "tokenIn": "USDC",
  "tokenOut": "SOL",
  "amount": 100
}
```
**Response**: `202 Accepted`
```json
{
  "success": true,
  "orderId": "550e8400...",
  "status": "pending",
  "websocketUrl": "/ws/orders/550e8400..."
}
```

### 2. Get Status
**GET** `/api/orders/:orderId`

**Response**:
```json
{
  "success": true,
  "order": {
    "status": "confirmed",
    "txHash": "0x123...",
    "executedPrice": 2.1
  }
}
```

### 3. Real-Time Updates (WebSocket)
**URL**: `ws://localhost:3000/ws/orders/:orderId`

**Events**:
*   `{ "status": "routing", ... }`
*   `{ "status": "building", ... }`
*   `{ "status": "confirmed", "txHash": "..." }`

### 4. Queue Stats
**GET** `/api/queue/stats`

Returns `waiting`, `active`, `completed`, and `failed` job counts.

---

## Troubleshooting

| Issue | Solution |
| :--- | :--- |
| **DB Connection Failed** | Ensure Docker is running. Check `DB_USER`/`DB_PASS` in `.env`. |
| **Redis Connection Failed** | Check `redis-cli ping`. Ensure default port `6379` is open. |
| **Order Stuck in 'Routing'** | Verify worker is running. Check logs for non-fatal errors. |
| **WebSocket Closed** | Use `ws://` protocol. Ensure correct `orderId` in URL. |

---
