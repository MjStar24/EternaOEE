import { DataSource } from 'typeorm';
import { Order as OrderEntity } from './entities/Order.js';
import config from '../config/env.js';

export const AppDataSource = new DataSource({
    type: 'postgres',
    host: config.DB.HOST,
    port: config.DB.PORT,
    username: config.DB.USER,
    password: config.DB.PASSWORD,
    database: config.DB.NAME,
    ssl: config.DB.SSL ? { rejectUnauthorized: false } : false,
    entities: [OrderEntity],
    synchronize: config.NODE_ENV === 'development',
    logging: config.LOG_LEVEL === 'debug',
    maxQueryExecutionTime: 1000
});

export const initDatabase = async () => {
    try {
        await AppDataSource.initialize();
        console.log('Database initialized');
    } catch (error: any) {
        console.error('DB error:', error);
        throw error;
    }
};

export const getOrderRepository = () => AppDataSource.getRepository(OrderEntity);
