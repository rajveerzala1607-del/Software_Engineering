import http from 'node:http';
import { getFirebaseAdmin } from './firebaseAdmin.js';
import {
  createRazorpayOrderHandler,
  verifyRazorpayPaymentHandler,
  trackPublicOrderHandler,
} from './razorpayService.js';

const PORT = Number(process.env.PORT || 5050);
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) {
        reject({ status: 413, message: 'Payload too large.' });
      }
    });
    req.on('end', () => {
      if (!body.trim()) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject({ status: 400, message: 'Invalid JSON request body.' });
      }
    });
    req.on('error', () => reject({ status: 400, message: 'Failed to read request body.' }));
  });
}

async function verifyAdminRequest(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw { status: 401, message: 'Missing Bearer token.' };
  }

  const idToken = authHeader.slice(7).trim();
  const admin = getFirebaseAdmin();
  // checkRevoked = true rejects revoked sessions immediately
  const decoded = await admin.auth().verifyIdToken(idToken, true);

  const hasAdminClaim = decoded.admin === true || decoded.role === 'admin';
  if (!hasAdminClaim) {
    throw { status: 403, message: 'Forbidden: Administrator claim required.' };
  }

  return { admin, decoded };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  if (pathname === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, { ok: true, service: 'vastraa-api-server' });
    return;
  }

  // Extract optional Firebase User UID for checkout & tracking when signed in
  const getOptionalUidFromReq = async () => {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) return null;
    try {
      const admin = getFirebaseAdmin();
      const decoded = await admin.auth().verifyIdToken(authHeader.slice(7).trim(), false);
      return decoded.uid;
    } catch {
      return null;
    }
  };

  // ==========================================
  // PUBLIC / CUSTOMER RAZORPAY & TRACKING ROUTES
  // ==========================================
  if (pathname === '/api/payments/razorpay/create-order' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const optionalUid = await getOptionalUidFromReq();
      const result = await createRazorpayOrderHandler(body, optionalUid);
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, err.status || 400, { error: err.message || 'Unable to create Razorpay order.' });
    }
    return;
  }

  if (pathname === '/api/payments/razorpay/verify' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const optionalUid = await getOptionalUidFromReq();
      const result = await verifyRazorpayPaymentHandler(body, optionalUid);
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, err.status || 400, {
        verified: false,
        error: err.message || 'Payment verification failed.',
      });
    }
    return;
  }

  const trackMatch = pathname.match(/^\/api\/orders\/track\/([^/]+)$/);
  if (trackMatch && req.method === 'GET') {
    try {
      const result = await trackPublicOrderHandler(trackMatch[1]);
      sendJson(res, 200, { order: result });
    } catch (err) {
      sendJson(res, err.status || 404, { error: err.message || 'Order not found.' });
    }
    return;
  }

  try {
    const { admin, decoded } = await verifyAdminRequest(req);
    const db = admin.firestore();

    // 1. Verify Admin Session
    if (pathname === '/api/admin/verify' && (req.method === 'POST' || req.method === 'GET')) {
      sendJson(res, 200, {
        verifiedByServer: true,
        uid: decoded.uid,
        email: decoded.email,
        role: 'admin',
      });
      return;
    }

    // 2. Server-Aggregated Overview KPIs
    if (pathname === '/api/admin/overview' && req.method === 'GET') {
      const [ordersSnap, productsSnap, usersSnap] = await Promise.all([
        db.collection('orders').get(),
        db.collection('products').get(),
        db.collection('users').get(),
      ]);
      const orders = ordersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const totalRevenueINR = orders
        .filter((o) => o.status !== 'Cancelled' && o.paymentStatus !== 'Refunded')
        .reduce((sum, o) => sum + Number(o.summary?.totalINR || 0), 0);

      sendJson(res, 200, {
        totalRevenueINR,
        totalOrders: orders.length,
        totalProducts: productsSnap.size,
        totalCustomers: usersSnap.size,
      });
      return;
    }

    // 3. Server-Verified Order Status Update
    const statusMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)\/status$/);
    if (statusMatch && req.method === 'POST') {
      const orderId = decodeURIComponent(statusMatch[1]);
      const body = await readJsonBody(req);
      const allowedStatuses = [
        'Atelier Confirmed',
        'Artisan Crafting',
        'Quality Inspection',
        'White-Glove Dispatched',
        'Delivered',
      ];
      if (!allowedStatuses.includes(body.status)) {
        sendJson(res, 400, { error: 'Invalid order status.' });
        return;
      }

      const orderRef = db.collection('orders').doc(orderId);
      const snap = await orderRef.get();
      if (!snap.exists) {
        sendJson(res, 404, { error: 'Order not found.' });
        return;
      }

      await orderRef.update({
        status: body.status,
        updatedAtISO: new Date().toISOString(),
        updatedByAdmin: decoded.email,
      });

      await db.collection('admin').doc('auditLogs').collection('entries').add({
        action: 'ORDER_STATUS_UPDATED',
        orderId,
        status: body.status,
        adminUid: decoded.uid,
        adminEmail: decoded.email,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      sendJson(res, 200, { ok: true, id: orderId, status: body.status });
      return;
    }

    // 4. Server-Verified Cancellation & Refund Processing
    const refundMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)\/refund$/);
    if (refundMatch && req.method === 'POST') {
      const orderId = decodeURIComponent(refundMatch[1]);
      const body = await readJsonBody(req);
      const orderRef = db.collection('orders').doc(orderId);
      const snap = await orderRef.get();

      if (!snap.exists) {
        sendJson(res, 404, { error: 'Order not found.' });
        return;
      }

      const orderData = snap.data();
      const refundAmountINR = Number(
        body.refundAmountINR ?? orderData.summary?.totalINR ?? 0
      );
      const refundReference = `RFD-${Date.now().toString(36).toUpperCase()}`;
      const refundedAtISO = new Date().toISOString();

      await orderRef.update({
        status: 'Cancelled',
        paymentStatus: 'Refunded',
        refundAmountINR,
        refundReference,
        refundReason: body.reason || 'Admin-authorized cancellation & refund',
        refundedAtISO,
        refundedBy: decoded.email,
      });

      await db.collection('admin').doc('auditLogs').collection('entries').add({
        action: 'ORDER_REFUND_PROCESSED',
        orderId,
        refundAmountINR,
        refundReference,
        reason: body.reason || '',
        adminUid: decoded.uid,
        adminEmail: decoded.email,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      sendJson(res, 200, {
        ok: true,
        id: orderId,
        status: 'Cancelled',
        paymentStatus: 'Refunded',
        refundAmountINR,
        refundReference,
        refundedAtISO,
      });
      return;
    }

    // 5. Server-Verified Product Create / Update / Delete
    if (pathname === '/api/admin/products' && req.method === 'POST') {
      const product = await readJsonBody(req);
      const docRef = await db.collection('products').add({
        ...product,
        createdBy: decoded.email,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      sendJson(res, 201, { ok: true, id: docRef.id, ...product });
      return;
    }

    const prodMatch = pathname.match(/^\/api\/admin\/products\/([^/]+)$/);
    if (prodMatch && req.method === 'PATCH') {
      const prodId = decodeURIComponent(prodMatch[1]);
      const updates = await readJsonBody(req);
      await db.collection('products').doc(prodId).set(
        {
          ...updates,
          updatedBy: decoded.email,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      sendJson(res, 200, { ok: true, id: prodId });
      return;
    }

    if (prodMatch && req.method === 'DELETE') {
      const prodId = decodeURIComponent(prodMatch[1]);
      await db.collection('products').doc(prodId).delete();
      sendJson(res, 200, { ok: true, id: prodId });
      return;
    }

    sendJson(res, 404, { error: 'Admin route not found.' });
  } catch (err) {
    sendJson(res, err.status || 401, {
      verifiedByServer: false,
      error: err.message || 'Unauthorized',
    });
  }
});

server.listen(PORT, () => {
  console.log(`[VASTRAA Admin API] Listening on http://localhost:${PORT}`);
});
