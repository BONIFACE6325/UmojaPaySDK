import { getDb } from '../core/db';

interface MnoResponse {
    status: 'SUCCESS' | 'FAILED';
    message: string;
    network_ref: string;
}

abstract class BaseMnoAdapter {
    abstract providerName: string;
    
    protected async log(message: string, reference: string) {
        const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
        const entry = `[MNO:${this.providerName}] [${timestamp}] ${message}`;
        console.log(entry);
        try {
            const db = getDb();
            await db.run('INSERT INTO logs (message, reference) VALUES (?, ?)', entry, reference);
        } catch (e) {}
    }

    async processPush(phone: string, amount: number, reference: string): Promise<MnoResponse> {
        await this.log(`Incoming USSD Push request for ${phone} (Amount: ${amount})`, reference);
        
        // Simulate network processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        await this.log(`USSD Menu displayed on handset. Awaiting PIN...`, reference);
        
        // Simulate user interaction delay
        await new Promise(resolve => setTimeout(resolve, 3000));

        const isSuccess = Math.random() > 0.05; // 95% success rate for MNOs
        
        if (isSuccess) {
            await this.log(`PIN Verified. Transaction authorized by ${this.providerName} Core Banking.`, reference);
            return {
                status: 'SUCCESS',
                message: 'Transaction completed successfully',
                network_ref: `MNO-${this.providerName.toUpperCase()}-${Date.now()}`
            };
        } else {
            await this.log(`Transaction rejected by ${this.providerName}. Reason: Insufficient Funds.`, reference);
            return {
                status: 'FAILED',
                message: 'MNO Error: Insufficient funds',
                network_ref: `MNO-ERR-${Date.now()}`
            };
        }
    }
}

export class VodacomAdapter extends BaseMnoAdapter {
    providerName = 'Vodacom (M-Pesa)';
}

export class TigoAdapter extends BaseMnoAdapter {
    providerName = 'Tigo (TigoPesa)';
}

export class AirtelAdapter extends BaseMnoAdapter {
    providerName = 'Airtel (Airtel Money)';
}

export class HalopesaAdapter extends BaseMnoAdapter {
    providerName = 'Halotel (Halopesa)';
}

export class MnoFactory {
    static getAdapter(provider: string) {
        const p = provider.toLowerCase();
        if (p.includes('voda')) return new VodacomAdapter();
        if (p.includes('tigo')) return new TigoAdapter();
        if (p.includes('airtel')) return new AirtelAdapter();
        if (p.includes('halo')) return new HalopesaAdapter();
        return new VodacomAdapter(); // Default
    }
}
