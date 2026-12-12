import { getFirebaseAdmin } from './firebaseAdmin.js';

/**
 * Usage:
 *   node setAdminClaim.js grant admin@vastraa.com
 *   node setAdminClaim.js revoke admin@vastraa.com
 */
const [action, email] = process.argv.slice(2);

if (!['grant', 'revoke'].includes(action) || !email) {
  console.error('Usage: node setAdminClaim.js <grant|revoke> <user-email>');
  process.exit(1);
}

async function run() {
  const admin = getFirebaseAdmin();
  const userRecord = await admin.auth().getUserByEmail(email.trim());

  const nextClaims =
    action === 'grant'
      ? { admin: true, role: 'admin' }
      : { admin: false, role: 'customer' };

  await admin.auth().setCustomUserClaims(userRecord.uid, nextClaims);
  // Revoke refresh tokens so the new claim takes effect cleanly on next sign-in
  await admin.auth().revokeRefreshTokens(userRecord.uid);

  console.log(
    `[VASTRAA Admin SDK] Custom claims updated for ${userRecord.email} (${userRecord.uid}):`,
    nextClaims
  );
}

run().catch((err) => {
  console.error('[VASTRAA Admin SDK Error]', err.message);
  process.exit(1);
});
