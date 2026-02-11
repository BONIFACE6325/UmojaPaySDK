const http = require('http');

const PORT = 3000;
const transactions = {};

const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.url === '/transaction' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const { reference, amount, phone } = data;

                console.log(`[MockServer] Received payment request:`, data);

                const transactionId = `TXN-${Math.floor(Math.random() * 1000000)}`;
                transactions[reference] = {
                    reference,
                    amount,
                    phone,
                    status: 'PENDING',
                    transactionId
                };

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    reference,
                    transactionId,
                    status: 'PENDING',
                    message: 'Transaction initiated'
                }));

                // Simulate callback
                setTimeout(() => {
                    if (transactions[reference]) {
                        transactions[reference].status = 'SUCCESS';
                        console.log(`[MockServer] Transaction ${reference} updated to SUCCESS`);
                    }
                }, 2000);

            } catch (e) {
                res.writeHead(400);
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });

    } else if (req.url.startsWith('/transaction/') && req.method === 'GET') {
        const reference = req.url.split('/')[2];
        const tx = transactions[reference];

        if (tx) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                reference: tx.reference,
                status: tx.status,
                transactionId: tx.transactionId
            }));
        } else {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Transaction not found' }));
        }
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`Standalone Mock Server running on http://localhost:${PORT}`);
});
