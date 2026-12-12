# VASTRAA Server-Side Admin SDK & Verification

This directory runs **strictly on the server** and is never bundled into the Vite frontend.

## 1. Install Server Dependencies
```bash
cd server
npm install
```

## 2. Configure Server Credentials
Export your Firebase Service Account credentials (never prefix with `VITE_`):
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`

Or point `GOOGLE_APPLICATION_CREDENTIALS` to your service-account JSON file outside the repository.

## 3. Assign Admin Role via Custom Claims
```bash
node setAdminClaim.js grant admin@vastraa.com
```
To revoke:
```bash
node setAdminClaim.js revoke admin@vastraa.com
```

## 4. Run Server-Side Admin Token Verifier
```bash
npm start
```
Listens on `http://localhost:5050` and verifies Firebase ID tokens (`POST /api/admin/verify`) using `verifyIdToken(idToken, true)` and custom claim enforcement (`decoded.admin === true`).
