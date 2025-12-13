import { v4 as uuidv4 } from 'uuid';
import config from '../config/env.js';

export const generateOrderId = (): string => uuidv4();

export const isValidToken = (token: string): boolean => /^[A-Za-z0-9]{1,20}$|^[A-Za-z0-9]{44}$/.test(token);

export const isValidAmount = (amount: number): boolean => amount > 0 && Number.isFinite(amount);

export const formatPrice = (price: number, decimals: number = 8): number =>
    parseFloat(price.toFixed(decimals));

export const retryWithBackoff = async <T>(
    fn: () => Promise<T>,
    maxAttempts: number = config.QUEUE.RETRY_ATTEMPTS,
    delayMs: number = config.QUEUE.RETRY_DELAY_MS
): Promise<T> => {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error instanceof Error ? error : new Error(String(error));
            if (attempt < maxAttempts) {
                const delay = delayMs * Math.pow(2, attempt - 1);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }

    throw lastError;
};

export const withTimeout = <T>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
    return Promise.race([
        promise,
        new Promise<T>((_, reject) =>
            setTimeout(() => reject(new Error(`Timeout after ${timeoutMs}ms`)), timeoutMs)
        )
    ]);
};
