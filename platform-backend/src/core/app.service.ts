import { getDb } from '../core/db';
import { generateApiKey, generateApiSecret } from '../core/crypto';

export class AppService {
    async createApplication(developerId: any, data: any) {
        const devId = Number(developerId);
        console.log(`[AppService] Creating app for Dev ID: ${devId}`);
        const db = getDb();
        const { name, description, callbackUrl } = data;

        const apiKey = generateApiKey();
        const apiSecret = generateApiSecret();

        const result = await db.run(
            `INSERT INTO applications (developer_id, name, description, api_key, api_secret, callback_url) 
       VALUES (?, ?, ?, ?, ?, ?)`,
            devId, name, description, apiKey, apiSecret, callbackUrl
        );

        return {
            id: result.lastID,
            name,
            apiKey,
            apiSecret,
            callbackUrl
        };
    }

    async getApplications(developerId: number) {
        console.log(`[AppService] Fetching apps for Developer ID: ${developerId} (Type: ${typeof developerId})`);
        const db = getDb();
        const apps = await db.all('SELECT * FROM applications WHERE developer_id = ?', developerId);
        console.log(`[AppService] Found ${apps.length} apps`);
        return apps;
    }

    async deleteApplication(developerId: number, appId: number) {
        const db = getDb();
        // Ensure the app belongs to the developer
        const app = await db.get('SELECT * FROM applications WHERE id = ? AND developer_id = ?', appId, developerId);
        if (!app) throw new Error("Application not found or unauthorized");

        // Cascade delete transactions first
        await db.run('DELETE FROM transactions WHERE app_id = ?', appId);

        // Delete the app
        await db.run('DELETE FROM applications WHERE id = ?', appId);

        return { message: "Application and associated transactions deleted successfully" };
    }

    async updateApplication(developerId: number, appId: number, data: any) {
        const db = getDb();
        console.log(`[AppService] Updating app ID: ${appId} for Dev: ${developerId}`, data);
        
        const app = await db.get('SELECT * FROM applications WHERE id = ? AND developer_id = ?', appId, developerId);
        if (!app) throw new Error("Application not found or unauthorized");

        // Prepare fields, prioritizing current values if not provided
        const name = data.name !== undefined ? data.name : app.name;
        const description = data.description !== undefined ? data.description : app.description;
        const callbackUrl = data.callback_url !== undefined ? data.callback_url : 
                           (data.callbackUrl !== undefined ? data.callbackUrl : app.callback_url);
        
        await db.run(
            `UPDATE applications SET 
                name = ?, 
                description = ?, 
                callback_url = ?
             WHERE id = ?`,
            [name, description, callbackUrl, appId]
        );

        return { message: "Application updated successfully" };
    }
}
