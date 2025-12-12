import dotenv from 'dotenv';

dotenv.config();

export const config = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT || '3000'),
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
    DB: {
        HOST: process.env.DB_HOST || 'localhost',
        PORT: parseInt(process.env.DB_PORT || '5432'),
        NAME: process.env.DB_NAME || 'oee_db',
        USER: process.env.DB_USER || 'postgres',
        PASSWORD: process.env.DB_PASSWORD || 'postgres',
        SSL: process.env.DB_SSL === 'true'
    },
    REDIS: {
        HOST: process.env.REDIS_HOST || 'localhost',
        PORT: parseInt(process.env.REDIS_PORT || '6379'),
        PASSWORD: process.env.REDIS_PASSWORD
    },
    QUEUE: {
        MAX_CONCURRENT: parseInt(process.env.MAX_CONCURRENT_ORDERS || '10'),
        TIMEOUT_MS: parseInt(process.env.ORDER_TIMEOUT_MS || '30000'),
        RETRY_ATTEMPTS: parseInt(process.env.RETRY_ATTEMPTS || '3'),
        RETRY_DELAY_MS: parseInt(process.env.RETRY_DELAY_MS || '2000')
    },
    DEX: {
        SLIPPAGE: parseFloat(process.env.SLIPPAGE_TOLERANCE || '0.01'),
        USE_MOCK: process.env.USE_MOCK_DEX === 'true'
    }
};

export default config;
