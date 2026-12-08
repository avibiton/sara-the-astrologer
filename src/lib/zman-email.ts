import type { ZmanEnrollment, ZmanGift, ZmanPackage } from '@/types/zman';
import { ZMAN_PACKAGES } from '@/data/zman';

const SARA_EMAIL = 'sara.the.astrologer@gmail.com';
const SENDER = { name: 'ZMAN | זמן by Sara the Astrologer', email: 'no-reply@saratheastrologer.com' };
const SITE = 'https://saratheastrologer.com';

async function sendEmail(to: { email: string; name: string }[], subject: string, html: string) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY!, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sender: SENDER, to, subject, htmlContent: html }),
  });
  if (!res.ok) {
    const err = await res.text();
    console.error('Brevo email error:', err);
    throw new Error('Failed to send email');
  }
}

function base(content: string) {
  return `
<div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: #090A1A; color: #F6F0E7; padding: 40px 32px;">
  <div style="text-align: center; margin-bottom: 32px; border-bottom: 1px solid rgba(203,170,104,0.2); padding-bottom: 24px;">
    <p style="color: #CBAA68; letter-spacing: 4px; font-size: 10px; text-transform: uppercase; margin: 0 0 8px;">ZMAN | זמן</p>
    <p style="color: #6B5A80; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0;">Monthly Cosmic Forecast · Sara the Astrologer</p>
  </div>
  ${content}
  <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(203,170,104,0.1); text-align: center;">
    <a href="${SITE}/zman" style="color: #CBAA68; font-size: 11px; text-decoration: none; letter-spacing: 2px; text-transform: uppercase;">${SITE}/zman</a>
    <p style="color: #3A2D4A; font-size: 11px; margin: 8px 0 0;">© ${new Date().getFullYear()} Sara the Astrologer · Sara Wigle</p>
  </div>
</div>`;
}

export function packageName(pkg: ZmanPackage) {
  return ZMAN_PACKAGES.find((p) => p.id === pkg)?.name ?? pkg;
}

// 1. New enrollment notification to Sara
export async function sendEnrollmentNotification(enrollment: ZmanEnrollment) {
  const html = base(`
    <h2 style="color: #CBAA68; font-weight: 300; font-size: 22px; margin: 0 0 20px;">New ZMAN Enrollment</h2>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      <tr><td style="padding: 6px 0; color: #6B5A80; width: 160px;">Name</td><td style="padding: 6px 0; font-weight: bold;">${enrollment.name}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Email</td><td style="padding: 6px 0;">${enrollment.email}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Package</td><td style="padding: 6px 0;">${packageName(enrollment.package)}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Amount</td><td style="padding: 6px 0; color: #CBAA68; font-size: 18px;">$${enrollment.finalPrice}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Birth Date</td><td style="padding: 6px 0;">${enrollment.birthDate}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Birth Time</td><td style="padding: 6px 0;">${enrollment.birthTime || 'Unknown'}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Birth Location</td><td style="padding: 6px 0;">${enrollment.birthLocation}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Delivery</td><td style="padding: 6px 0;">${enrollment.deliveryFormat.toUpperCase()}${enrollment.whatsappNumber ? ` — ${enrollment.whatsappNumber}` : ''}</td></tr>
      ${enrollment.promoCode ? `<tr><td style="padding: 6px 0; color: #6B5A80;">Promo Code</td><td style="padding: 6px 0;">${enrollment.promoCode} (${enrollment.discountPercent}% off)</td></tr>` : ''}
    </table>
    <p style="color: #B8A8C7; font-size: 13px; margin: 0;">Enrollment ID: <code style="color: #CBAA68;">${enrollment.id}</code></p>
    <p style="color: #B8A8C7; font-size: 13px; margin: 8px 0 0;">Status: <strong style="color: #E2C88C;">Awaiting payment confirmation</strong></p>
  `);
  await sendEmail([{ email: SARA_EMAIL, name: 'Sara Wigle' }], `New ZMAN Enrollment — ${enrollment.name} (${packageName(enrollment.package)})`, html);
}

// 2. Enrollment confirmation to client
export async function sendEnrollmentConfirmation(enrollment: ZmanEnrollment) {
  const html = base(`
    <h2 style="color: #CBAA68; font-weight: 300; font-size: 22px; margin: 0 0 8px;">Welcome to ZMAN | זמן</h2>
    <p style="color: #B8A8C7; margin: 0 0 24px; line-height: 1.7;">Hi ${enrollment.name}, your enrollment has been received. Sara will review your payment and activate your subscription shortly.</p>
    <div style="background: rgba(203,170,104,0.05); border: 1px solid rgba(203,170,104,0.15); padding: 20px; margin-bottom: 24px;">
      <p style="color: #CBAA68; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 12px;">Your Subscription</p>
      <p style="color: #F6F0E7; margin: 0 0 4px; font-size: 18px;">${packageName(enrollment.package)}</p>
      <p style="color: #CBAA68; font-size: 20px; margin: 0 0 8px;">$${enrollment.finalPrice}</p>
      <p style="color: #B8A8C7; font-size: 13px; margin: 0;">Forecast delivered via ${enrollment.deliveryFormat === 'pdf' ? 'Email (PDF)' : 'WhatsApp'} each month</p>
    </div>
    <p style="color: #B8A8C7; line-height: 1.7;">Once Sara confirms your payment, you'll receive a welcome email and your first forecast will be delivered within a few days. If you have any questions, feel free to reply to this email.</p>
  `);
  await sendEmail([{ email: enrollment.email, name: enrollment.name }], 'Your ZMAN enrollment has been received — Sara the Astrologer', html);
}

// 3. Payment screenshot received — notify Sara
export async function sendPaymentScreenshotNotification(enrollment: ZmanEnrollment) {
  const html = base(`
    <h2 style="color: #CBAA68; font-weight: 300; font-size: 22px; margin: 0 0 20px;">Payment Screenshot Received</h2>
    <p style="color: #B8A8C7; margin: 0 0 20px;">${enrollment.name} has submitted a payment screenshot for their ZMAN enrollment.</p>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      <tr><td style="padding: 6px 0; color: #6B5A80; width: 160px;">Name</td><td style="padding: 6px 0;">${enrollment.name}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Email</td><td style="padding: 6px 0;">${enrollment.email}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Package</td><td style="padding: 6px 0;">${packageName(enrollment.package)}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Amount</td><td style="padding: 6px 0; color: #CBAA68;">$${enrollment.finalPrice}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Enrollment ID</td><td style="padding: 6px 0;"><code>${enrollment.id}</code></td></tr>
    </table>
    <p style="color: #B8A8C7; font-size: 13px;">Check the admin dashboard to review and confirm payment.</p>
  `);
  await sendEmail([{ email: SARA_EMAIL, name: 'Sara Wigle' }], `Payment Screenshot — ${enrollment.name} ($${enrollment.finalPrice} ${packageName(enrollment.package)})`, html);
}

// 4. Subscription activated — to client
export async function sendActivationEmail(enrollment: ZmanEnrollment) {
  const html = base(`
    <h2 style="color: #CBAA68; font-weight: 300; font-size: 22px; margin: 0 0 8px;">Your ZMAN Subscription is Active ✦</h2>
    <p style="color: #B8A8C7; margin: 0 0 24px; line-height: 1.7;">Hi ${enrollment.name}, your payment has been confirmed and your ZMAN subscription is now active.</p>
    <div style="background: rgba(203,170,104,0.05); border: 1px solid rgba(203,170,104,0.15); padding: 20px; margin-bottom: 24px;">
      <p style="color: #CBAA68; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 12px;">Active Subscription</p>
      <p style="color: #F6F0E7; margin: 0 0 4px;">${packageName(enrollment.package)}</p>
      ${enrollment.renewalDate ? `<p style="color: #B8A8C7; font-size: 13px; margin: 0;">Next renewal: ${new Date(enrollment.renewalDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>` : ''}
    </div>
    <p style="color: #B8A8C7; line-height: 1.7;">Your first personalized monthly forecast will arrive within a few days. Sara prepares each forecast by hand, with intention and care — looking at the month's transits through the lens of your unique natal chart.</p>
    <p style="color: #B8A8C7; line-height: 1.7; margin-top: 16px;">Welcome to the ZMAN community.</p>
    <p style="color: #CBAA68; font-style: italic; margin-top: 24px; font-size: 16px;">— Sara</p>
  `);
  await sendEmail([{ email: enrollment.email, name: enrollment.name }], 'Your ZMAN subscription is active — welcome ✦', html);
}

// 5. Gift purchase notification to Sara
export async function sendGiftNotification(gift: ZmanGift) {
  const html = base(`
    <h2 style="color: #CBAA68; font-weight: 300; font-size: 22px; margin: 0 0 20px;">New ZMAN Gift Purchase</h2>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      <tr><td style="padding: 6px 0; color: #6B5A80; width: 160px;">From</td><td style="padding: 6px 0;">${gift.purchaserName} (${gift.purchaserEmail})</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">To</td><td style="padding: 6px 0;">${gift.recipientName} (${gift.recipientEmail})</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Package</td><td style="padding: 6px 0;">${packageName(gift.package)}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Amount</td><td style="padding: 6px 0; color: #CBAA68;">$${gift.finalPrice}</td></tr>
      <tr><td style="padding: 6px 0; color: #6B5A80;">Gift Code</td><td style="padding: 6px 0;"><code>${gift.giftCode}</code></td></tr>
    </table>
    ${gift.giftMessage ? `<div style="padding: 16px; background: rgba(107,90,128,0.1); border-left: 3px solid #6B5A80; margin-top: 16px;"><p style="color: #B8A8C7; margin: 0; font-style: italic;">${gift.giftMessage}</p></div>` : ''}
  `);
  await sendEmail([{ email: SARA_EMAIL, name: 'Sara Wigle' }], `New ZMAN Gift Purchase — ${gift.purchaserName} → ${gift.recipientName}`, html);
}

// 6. Gift confirmation to purchaser
export async function sendGiftConfirmation(gift: ZmanGift) {
  const html = base(`
    <h2 style="color: #CBAA68; font-weight: 300; font-size: 22px; margin: 0 0 8px;">Your Gift is on Its Way ✦</h2>
    <p style="color: #B8A8C7; margin: 0 0 24px; line-height: 1.7;">Hi ${gift.purchaserName}, your ZMAN gift for ${gift.recipientName} has been received. Once payment is confirmed, a gift certificate will be sent to ${gift.recipientEmail}.</p>
    <div style="background: rgba(203,170,104,0.05); border: 1px solid rgba(203,170,104,0.15); padding: 20px; margin-bottom: 24px;">
      <p style="color: #CBAA68; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 12px;">Gift Details</p>
      <p style="color: #F6F0E7; margin: 0 0 4px;">${packageName(gift.package)} — for ${gift.recipientName}</p>
      <p style="color: #CBAA68; font-size: 18px; margin: 0;">$${gift.finalPrice}</p>
    </div>
  `);
  await sendEmail([{ email: gift.purchaserEmail, name: gift.purchaserName }], 'Your ZMAN gift has been received — Sara the Astrologer', html);
}

// 7. Gift certificate to recipient
export async function sendGiftCertificate(gift: ZmanGift) {
  const html = base(`
    <h2 style="color: #CBAA68; font-weight: 300; font-size: 24px; margin: 0 0 8px; text-align: center;">You've received a gift ✦</h2>
    <p style="color: #B8A8C7; text-align: center; margin: 0 0 32px;">${gift.purchaserName} has gifted you a ZMAN subscription</p>
    <div style="background: rgba(203,170,104,0.08); border: 1px solid rgba(203,170,104,0.3); padding: 32px; text-align: center; margin-bottom: 24px;">
      <p style="color: #6B5A80; font-size: 10px; letter-spacing: 3px; text-transform: uppercase; margin: 0 0 8px;">ZMAN | זמן</p>
      <p style="color: #F6F0E7; font-size: 20px; margin: 0 0 4px;">${packageName(gift.package)}</p>
      <p style="color: #B8A8C7; font-size: 13px; margin: 0 0 20px;">Monthly Personalized Cosmic Forecast</p>
      <p style="color: #CBAA68; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 8px;">Your Gift Code</p>
      <p style="color: #F6F0E7; font-size: 28px; font-family: monospace; letter-spacing: 4px; margin: 0;">${gift.giftCode}</p>
    </div>
    ${gift.giftMessage ? `<div style="padding: 16px; background: rgba(107,90,128,0.1); border-left: 3px solid #6B5A80; margin-bottom: 24px;"><p style="color: #B8A8C7; margin: 0; font-style: italic;">"${gift.giftMessage}"</p><p style="color: #6B5A80; margin: 8px 0 0; font-size: 12px;">— ${gift.purchaserName}</p></div>` : ''}
    <p style="color: #B8A8C7; text-align: center; line-height: 1.7;">To redeem your gift, visit <a href="${SITE}/zman/enroll?gift=${gift.giftCode}" style="color: #CBAA68;">${SITE}/zman</a> and enter your gift code during enrollment.</p>
  `);
  await sendEmail([{ email: gift.recipientEmail, name: gift.recipientName }], `${gift.purchaserName} has gifted you a ZMAN subscription ✦`, html);
}

// 8. Renewal reminder — sent ~7 days before renewal
export async function sendMonthlyForecast(
  clientName: string,
  clientEmail: string,
  month: string,
  forecastText: string,
  audioUrl?: string
) {
  const [y, mo] = month.split('-').map(Number);
  const monthLabel = new Date(y, mo - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const forecastHtml = forecastText
    .split(/\n{2,}/)
    .map((p) => `<p style="color: #B8A8C7; margin: 0 0 16px; line-height: 1.8;">${p.replace(/\n/g, '<br/>')}</p>`)
    .join('');

  const audioSection = audioUrl
    ? `<div style="margin: 24px 0; padding: 16px 20px; border: 1px solid rgba(203,170,104,0.25); background: rgba(203,170,104,0.04);">
        <p style="color: #CBAA68; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; margin: 0 0 6px;">Voice Recording</p>
        <p style="color: #B8A8C7; font-size: 13px; margin: 0 0 12px;">Sara recorded this forecast for you. Listen or download below.</p>
        <a href="${audioUrl}" style="display: inline-block; padding: 8px 20px; border: 1px solid rgba(203,170,104,0.4); color: #CBAA68; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; text-decoration: none;">▶ Listen to Forecast</a>
       </div>`
    : '';

  const html = base(`
    <p style="color: #CBAA68; font-size: 11px; letter-spacing: 0.25em; text-transform: uppercase; margin: 0 0 8px;">${monthLabel}</p>
    <h2 style="color: #F6F0E7; font-weight: 300; font-size: 24px; margin: 0 0 24px; font-family: Georgia, serif;">Your Monthly Forecast, ${clientName}</h2>
    ${audioSection}
    <div style="border-top: 1px solid rgba(203,170,104,0.2); padding-top: 24px; margin-bottom: 24px;">
      ${forecastHtml}
    </div>
    <p style="color: #6B5A80; font-size: 12px; line-height: 1.7; border-top: 1px solid rgba(203,170,104,0.1); padding-top: 16px; margin-top: 8px;">
      This forecast was prepared personally for you by Sara. If you have questions or would like to explore any theme further, reply to this email.
    </p>
  `);

  await sendEmail([{ email: clientEmail, name: clientName }], `Your ZMAN Forecast — ${monthLabel}`, html);
}

export async function sendRenewalReminder(enrollment: ZmanEnrollment, daysUntil?: number) {
  const renewalUrl = `${SITE}/zman/renew?id=${enrollment.id}`;
  const expiryLabel = enrollment.renewalDate
    ? new Date(enrollment.renewalDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'soon';
  const urgency = daysUntil === 1
    ? `<p style="color: #E2886C; font-size: 13px; font-weight: bold; margin: 0 0 20px;">⚠ Your subscription expires tomorrow.</p>`
    : daysUntil === 2
    ? `<p style="color: #E2C88C; font-size: 13px; margin: 0 0 20px;">Your subscription expires in 2 days.</p>`
    : '';
  const subject = daysUntil === 1
    ? 'Last chance — your ZMAN subscription expires tomorrow'
    : daysUntil === 2
    ? 'Your ZMAN subscription expires in 2 days'
    : 'Your ZMAN subscription renews soon';
  const html = base(`
    <h2 style="color: #CBAA68; font-weight: 300; font-size: 22px; margin: 0 0 8px;">Your ZMAN Subscription Renews Soon</h2>
    ${urgency}
    <p style="color: #B8A8C7; margin: 0 0 20px; line-height: 1.7;">Hi ${enrollment.name}, your ${packageName(enrollment.package)} subscription expires on <strong style="color: #F6F0E7;">${expiryLabel}</strong>.</p>
    <div style="text-align: center; margin: 24px 0;">
      <a href="${renewalUrl}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(to right, #CBAA68, #E2C88C); color: #090A1A; font-size: 11px; letter-spacing: 0.25em; text-transform: uppercase; font-weight: bold; text-decoration: none;">Renew My Subscription →</a>
    </div>
    <p style="color: #B8A8C7; line-height: 1.7; font-size: 13px;">The renewal page will show your subscription details and payment instructions. Your rate stays the same: <strong style="color: #CBAA68;">$${enrollment.finalPrice}</strong>.</p>
    <p style="color: #B8A8C7; line-height: 1.7; margin-top: 16px; font-size: 13px;">If you would like to pause or cancel, simply reply to this email.</p>
    <p style="color: #4A3D5C; font-size: 11px; margin-top: 24px;">Or copy this link: <a href="${renewalUrl}" style="color: #6B5A80;">${renewalUrl}</a></p>
  `);
  await sendEmail([{ email: enrollment.email, name: enrollment.name }], subject, html);
}
