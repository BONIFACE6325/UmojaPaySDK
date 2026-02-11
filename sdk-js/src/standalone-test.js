const http = require('http');

console.log('--- Starting Standalone Payment Test ---');

const postData = JSON.stringify({
    amount: 5000,
    phone: '255712345678',
    reference: 'TEST-STANDALONE'
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/transaction',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        console.log('Payment Response:', JSON.parse(data));

        // Poll status after 3 seconds
        setTimeout(checkStatus, 3000);
    });
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
});

req.write(postData);
req.end();

function checkStatus() {
    http.get('http://localhost:3000/transaction/TEST-STANDALONE', (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
            console.log('Status Query Response:', JSON.parse(data));
        });
    }).on('error', (e) => {
        console.error(`Problem with status query: ${e.message}`);
    });
}
