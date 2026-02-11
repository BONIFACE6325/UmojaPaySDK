import crypto from 'crypto-js';

export const signRequest = (payload: any, secret: string) => {
    return crypto.HmacSHA256(JSON.stringify(payload), secret).toString();
};
