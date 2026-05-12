import bcrypt from 'bcrypt';
import crypto from 'crypto';

export const hashPassword = async (password: string) => {
    return await bcrypt.hash(password, 10);
};

export const comparePassword = async (password: string, hash: string) => {
    return await bcrypt.compare(password, hash);
};

export const generateApiKey = () => {
    return `tzp_live_${crypto.randomBytes(16).toString('hex')}`;
};

export const generateApiSecret = () => {
    return crypto.randomBytes(32).toString('hex');
};

export const signRequest = (payload: any, secret: string) => {
    // Sort keys alphabetically to ensure consistent signature across languages
    const sortedPayload = Object.keys(payload).sort().reduce((acc: any, key) => {
        acc[key] = payload[key];
        return acc;
    }, {});

    return crypto.createHmac('sha256', secret)
        .update(JSON.stringify(sortedPayload))
        .digest('hex');
};
