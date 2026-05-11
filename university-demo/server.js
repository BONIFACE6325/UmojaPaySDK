require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { initDb, getDb } = require('./database');
const { TzPay } = require('tzpay-library');

const app = express();
const PORT = 3000;

// Configuration from .env
const API_KEY = process.env.API_KEY;
const API_SECRET = process.env.API_SECRET;
const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:4000/api';
const ENVIRONMENT = process.env.TZPAY_ENV || 'sandbox';

// Initialize SDK
let tzPay;
try {
    const config = {
        apiKey: API_KEY,
        apiSecret: API_SECRET,
        environment: ENVIRONMENT,
        gatewayUrl: GATEWAY_URL
    };

    // If production, you can add ClickPesa credentials here
    if (ENVIRONMENT === 'production' && process.env.CP_CLIENT_ID) {
        config.gateway = {
            clickpesa: {
                apiKey: process.env.CP_CLIENT_ID,
                apiSecret: process.env.CP_API_KEY
            }
        };
    }

    tzPay = new TzPay(config);
} catch (e) {
    console.warn("TzPay SDK not initialized properly:", e.message);
}

app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));

// Routes

// 1. Home - List Degrees
app.get('/', async (req, res) => {
    const db = await getDb();
    const courses = await db.all('SELECT * FROM courses');
    res.render('index', { courses, error: null });
});

// 2. Enrollment Page
app.get('/enroll/:id', async (req, res) => {
    const db = await getDb();
    const course = await db.get('SELECT * FROM courses WHERE id = ?', req.params.id);
    res.render('enroll', { course, API_KEY });
});

// 3. Process Payment (Initiated by Backend)
app.post('/pay', async (req, res) => {
    let { courseId, phone, provider } = req.body;

    // Auto-format: Convert 07... to 2557...
    if (phone.startsWith('0')) {
        phone = '255' + phone.substring(1);
    }

    // Server-side validation (Mapping back to allowed prefixes)
    const prefixes = {
        mpesa: ['25574', '25575', '25576'],
        tigopesa: ['25565', '25567', '25571', '25577'],
        airtel: ['25568', '25569', '25578', '25579'],
        halotel: ['25561', '25562'],
        ttcl: ['25573']
    };

    const prefix2 = phone.substring(0, 5);
    if (!prefixes[provider]?.includes(prefix2)) {
        const db = await getDb();
        return res.render('index', {
            courses: await db.all('SELECT * FROM courses'),
            error: `Invalid ${provider} number format. Must start with ${prefixes[provider].map(p => p.replace('255', '0')).join(', ')}.`
        });
    }

    // We need to fetch the course price
    const db = await getDb();
    const course = await db.get('SELECT * FROM courses WHERE id = ?', courseId);

    // Create a local enrollment record first (PENDING)
    const orderId = `UNI-${Date.now()}`;
    await db.run(
        'INSERT INTO enrollments (order_id, student_name, course_id, phone, status) VALUES (?, ?, ?, ?, ?)',
        orderId, 'Awaiting network response...', courseId, phone, 'PENDING'
    );

    try {
        // Call TzPay SDK
        // Note: In this demo, we can either use the SDK on the backend OR allow the frontend to call the Platform directly.
        // The SRS says "system which will send those request". Best practice is Backend-to-Backend for security.

        if (!tzPay) throw new Error("TzPay not configured. check server.js");

        const paymentRequest = {
            provider: provider,
            phone: phone,
            amount: course.price,
            reference: orderId
        };

        // If we are in production, force ClickPesa Live Credentials
        if (ENVIRONMENT === 'production') {
            paymentRequest.live_credentials = {
                gateway: 'clickpesa',
                apiKey: process.env.CP_CLIENT_ID,
                apiSecret: process.env.CP_API_KEY,
                environment: 'production'
            };
        }

        const payment = await tzPay.requestPayment(paymentRequest);

        console.log(`[University] Payment initiated for ${phone} via ${provider}`);
        res.render('success', { orderId, message: 'Payment Initiated. check your phone.' });

    } catch (e) {
        console.error(e);
        res.render('index', { courses: await db.all('SELECT * FROM courses'), error: 'Payment Failed: ' + e.message });
    }
});

// 3.5 Process Payment (AJAX)
app.post('/pay-ajax', async (req, res) => {
    let { courseId, phone, provider } = req.body;

    if (phone.startsWith('0')) {
        phone = '255' + phone.substring(1);
    }

    const db = await getDb();
    const course = await db.get('SELECT * FROM courses WHERE id = ?', courseId);
    if (!course) return res.json({ success: false, error: "Course not found" });

    const orderId = `UNI-${Date.now()}`;
    // Initialize with a placeholder name
    await db.run(
        'INSERT INTO enrollments (order_id, student_name, course_id, phone, status) VALUES (?, ?, ?, ?, ?)',
        orderId, 'Awaiting network response...', courseId, phone, 'PENDING'
    );

    try {
        if (!tzPay) throw new Error("TzPay not configured");

        const paymentRequest = {
            provider: provider,
            phone: phone,
            amount: course.price,
            reference: orderId
        };

        if (ENVIRONMENT === 'production') {
            paymentRequest.live_credentials = {
                gateway: 'clickpesa',
                apiKey: process.env.CP_CLIENT_ID,
                apiSecret: process.env.CP_API_KEY,
                environment: 'production'
            };
        }

        const payment = await tzPay.requestPayment(paymentRequest);

        console.log(`[University] AJAX Payment initiated for ${phone} via ${provider}`);
        res.json({ 
            success: true, 
            orderId, 
            amount: course.price, 
            courseName: course.name 
        });

    } catch (e) {
        console.error(e);
        res.json({ success: false, error: e.message });
    }
});

// 4. Enrollment Status Page
app.get('/status/:orderId', async (req, res) => {
    const db = await getDb();
    let enrollment = await db.get(
        `SELECT e.*, c.name as course_name 
         FROM enrollments e 
         JOIN courses c ON e.course_id = c.id 
         WHERE e.order_id = ?`,
        req.params.orderId
    );

    if (!enrollment) return res.status(404).send("Enrollment not found");

    // SELF-HEALING: If pending locally, check the real-time status from TzPay Backend
    if (enrollment.status === 'PENDING') {
        try {
            console.log(`[University] 🔄 SYNC ATTEMPT for ${enrollment.order_id}`);
            const response = await require('axios').get(`${GATEWAY_URL}/payment/${enrollment.order_id}`, {
                headers: {
                    'Authorization': `Bearer ${API_KEY}`,
                    'X-API-Secret': API_SECRET
                },
                timeout: 5000
            });

            const remoteTx = response.data;
            console.log(`[University] 📡 BACKEND RESPONSE for ${enrollment.order_id}:`, JSON.stringify(remoteTx));

            if (remoteTx && remoteTx.status !== 'PENDING') {
                console.log(`[University] ✅ SUCCESS: Remote status is ${remoteTx.status}. Updating local DB...`);
                const officialName = remoteTx.customer_name || enrollment.student_name;
                
                await db.run(
                    'UPDATE enrollments SET status = ?, student_name = ? WHERE order_id = ?',
                    remoteTx.status, officialName, enrollment.order_id
                );

                enrollment.status = remoteTx.status;
                enrollment.student_name = officialName;
            } else {
                console.log(`[University] ⏳ Backend still says PENDING for ${enrollment.order_id}`);
            }
        } catch (e) {
            console.error(`[University] ❌ SYNC ERROR for ${enrollment.order_id}:`, e.message);
            if (e.response) {
                console.error(`[University] Error Data:`, e.response.data);
            }
        }
    }

    res.render('status', { enrollment });
});

// 4.5 Enrollment Status Polling (JSON)
app.get('/status-json/:orderId', async (req, res) => {
    const db = await getDb();
    const enrollment = await db.get(
        'SELECT status, student_name FROM enrollments WHERE order_id = ?',
        req.params.orderId
    );
    if (!enrollment) return res.status(404).json({ error: 'Not found' });
    res.json({ status: enrollment.status, studentName: enrollment.student_name });
});

// 5. Admin Dashboard - Revenue & Enrollment Report
app.get('/admin', async (req, res) => {
    const db = await getDb();
    const enrollments = await db.all(
        `SELECT e.*, c.name as course_name, c.price 
         FROM enrollments e 
         JOIN courses c ON e.course_id = c.id 
         ORDER BY e.id DESC`
    );
    
    // Calculate Total Revenue
    const stats = await db.get(
        `SELECT COUNT(*) as total_students, SUM(c.price) as total_revenue 
         FROM enrollments e 
         JOIN courses c ON e.course_id = c.id 
         WHERE e.status = 'SUCCESS'`
    );

    res.render('admin', { enrollments, stats: stats || { total_students: 0, total_revenue: 0 } });
});

// 6. Admission Letter & Receipt
app.get('/receipt/:orderId', async (req, res) => {
    const db = await getDb();
    const enrollment = await db.get(
        `SELECT e.*, c.name as course_name, c.price, c.duration 
         FROM enrollments e 
         JOIN courses c ON e.course_id = c.id 
         WHERE e.order_id = ? AND e.status = 'SUCCESS'`,
        req.params.orderId
    );

    if (!enrollment) return res.send("Receipt only available for successful payments.");
    res.render('receipt', { enrollment });
});

// Hidden route to reset for demo
app.get('/clear-data', async (req, res) => {
    const db = await getDb();
    await db.run('DELETE FROM enrollments');
    res.send("<h1>Database Reset!</h1><p>All transactions have been deleted. You can now start the demo fresh.</p><a href='/'>Back to Home</a>");
});

// 5. Webhook Handler (THE CRITICAL PART)
app.post('/callback', async (req, res) => {
    const signature = req.headers['x-signature'];
    const payload = req.body;

    console.log('[University] Webhook Received:', payload);

    // Verify Signature (Important!)
    // In a real app: if (signRequest(payload, API_SECRET) !== signature) return res.sendStatus(403);

    // Update Database with Status and Official Name from Provider
    const db = await getDb();
    
    // Extract name if provided by the gateway (ClickPesa/UmojaPay)
    const officialName = payload.account_name || payload.customer_name || null;

    if (officialName) {
        await db.run(
            'UPDATE enrollments SET status = ?, student_name = ? WHERE order_id = ?',
            payload.status, officialName, payload.reference
        );
    } else {
        await db.run(
            'UPDATE enrollments SET status = ? WHERE order_id = ?',
            payload.status, payload.reference
        );
    }

    console.log(`[University] Enrollment ${payload.reference} updated to ${payload.status}. Official Name: ${officialName || 'N/A'}`);
    res.sendStatus(200);
});

initDb().then(() => {
    app.listen(PORT, () => {
        console.log(`University Demo running on http://localhost:${PORT}`);
    });
});
