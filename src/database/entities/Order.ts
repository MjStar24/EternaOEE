import {
    Entity,
    PrimaryColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index
} from 'typeorm';
import { OrderStatus } from '../../types/order.js';

@Entity('orders')
@Index(['userId', 'createdAt'])
@Index(['status'])
export class Order {
    @PrimaryColumn('uuid')
    id!: string;

    @Column({ type: 'text' })
    userId!: string;

    @Column({ type: 'text' })
    tokenIn!: string;

    @Column({ type: 'text' })
    tokenOut!: string;

    @Column('decimal', { precision: 20, scale: 8 })
    amount!: number;

    @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
    status!: OrderStatus;

    @Column({ type: 'text', nullable: true })
    selectedDex?: 'raydium' | 'meteora';

    @Column('decimal', { precision: 20, scale: 8, nullable: true })
    executedPrice?: number;

    @Column({ type: 'text', nullable: true })
    txHash?: string;

    @Column({ type: 'text', nullable: true })
    errorMessage?: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
