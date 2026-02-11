import crypto from 'crypto';

export const signRequest = (payload: any, secret: string): string => {
    return crypto.createHmac('sha256', secret)
        .update(JSON.stringify(payload))
        .digest('hex');
};
