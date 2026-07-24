const admin = require('firebase-admin');
const https = require('https');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)),
  });
}

const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

exports.handler = async function (event) {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: HEADERS, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: HEADERS, body: '{"error":"Method not allowed"}' };

  try {
    const { email } = JSON.parse(event.body || '{}');
    if (!email) return { statusCode: 400, headers: HEADERS, body: '{"error":"Email required"}' };

    const resetLink = await admin.auth().generatePasswordResetLink(email);
    await sendViaResend(email, resetLink);

    return { statusCode: 200, headers: HEADERS, body: '{"success":true}' };
  } catch (err) {
    console.error('send-reset-email error:', err.message);
    return { statusCode: 500, headers: HEADERS, body: JSON.stringify({ error: err.message }) };
  }
};

function sendViaResend(toEmail, resetLink) {
  return new Promise((resolve, reject) => {
    const html = `
      <div style="font-family: 'Nunito', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 32px; background: #f8f9ff;">
        <div style="background: #fff; border-radius: 24px; border: 2.5px solid #e8e8f0; padding: 32px; text-align: center;">
          <div style="font-size: 32px; font-weight: 900; color: #5bc236; margin-bottom: 4px;">StudyUp</div>
          <div style="font-size: 12px; font-weight: 800; color: #aaaacc; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 28px;">YOUR PATH TO SAGE</div>
          <p style="font-size: 16px; font-weight: 700; color: #3c3c5a; margin-bottom: 8px;">Password Reset</p>
          <p style="font-size: 14px; color: #7b7ba0; font-weight: 600; margin-bottom: 28px;">Click the button below to set a new password. This link expires in 1 hour.</p>
          <a href="${resetLink}" style="display: inline-block; background: #5bc236; color: #fff; padding: 14px 32px; border-radius: 14px; border-bottom: 4px solid #3e9a22; text-decoration: none; font-weight: 900; font-size: 16px; margin-bottom: 24px;">Reset My Password</a>
          <p style="font-size: 12px; color: #aaaacc; margin-top: 16px;">If you didn't request this, ignore this email — your password won't change.</p>
        </div>
      </div>`;

    const body = JSON.stringify({
      from: process.env.RESEND_FROM || 'StudyUp <onboarding@resend.dev>',
      to: [toEmail],
      subject: 'Reset your StudyUp password',
      html,
    });

    const req = https.request({
      hostname: 'api.resend.com',
      path: '/emails',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => res.statusCode < 300 ? resolve(data) : reject(new Error(`Resend ${res.statusCode}: ${data}`)));
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}
