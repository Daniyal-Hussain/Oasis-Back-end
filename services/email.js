import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM = process.env.SMTP_FROM || 'Oasis Resort <noreply@oasisresort.com>';

// ── Email Templates ──────────────────────────────────────────────────────────

function baseTemplate(content) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background:#0f0d0a;font-family:'Helvetica Neue',Arial,sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#1a1714;border:1px solid rgba(201,168,108,0.2);">
        <!-- Header -->
        <div style="text-align:center;padding:2rem;border-bottom:1px solid rgba(201,168,108,0.15);">
          <h1 style="font-family:Georgia,serif;color:#c9a86c;font-size:28px;margin:0;letter-spacing:3px;">OASIS</h1>
          <p style="color:#8a7a6a;font-size:11px;letter-spacing:4px;text-transform:uppercase;margin:4px 0 0;">BaseCamp Katpana</p>
        </div>
        <!-- Content -->
        <div style="padding:2rem;color:#c8b898;font-size:14px;line-height:1.8;">
          ${content}
        </div>
        <!-- Footer -->
        <div style="text-align:center;padding:1.5rem;border-top:1px solid rgba(201,168,108,0.1);color:#5a4a3a;font-size:11px;">
          <p style="margin:0;">Oasis BaseCamp Katpana · Katpana Desert, Skardu, Gilgit Baltistan</p>
          <p style="margin:4px 0 0;">+923554588258 · dhmalik045@gmail.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// ── Send Functions ───────────────────────────────────────────────────────────

export async function sendBookingConfirmation(booking) {
  const content = `
    <h2 style="font-family:Georgia,serif;color:#e8d9c0;font-size:22px;margin:0 0 8px;">Reservation Confirmed</h2>
    <div style="width:40px;height:2px;background:#c9a86c;margin-bottom:20px;"></div>
    <p>Dear <strong>${booking.firstName} ${booking.lastName}</strong>,</p>
    <p>Thank you for choosing Oasis BaseCamp Katpana. Your reservation has been confirmed.</p>
    
    <div style="background:#0f0d0a;border:1px solid rgba(201,168,108,0.12);padding:20px;margin:20px 0;">
      <h3 style="font-family:Georgia,serif;color:#c9a86c;font-size:16px;margin:0 0 12px;">Booking Details</h3>
      <table style="width:100%;font-size:13px;color:#c8b898;">
        <tr><td style="padding:6px 0;color:#8a7a6a;">Booking ID</td><td style="text-align:right;">#${booking.id}</td></tr>
        <tr><td style="padding:6px 0;color:#8a7a6a;">Room</td><td style="text-align:right;">${booking.roomName}</td></tr>
        <tr><td style="padding:6px 0;color:#8a7a6a;">Check-In</td><td style="text-align:right;">${booking.checkIn}</td></tr>
        <tr><td style="padding:6px 0;color:#8a7a6a;">Check-Out</td><td style="text-align:right;">${booking.checkOut}</td></tr>
        <tr><td style="padding:6px 0;color:#8a7a6a;">Guests</td><td style="text-align:right;">${booking.adults} Adult${booking.adults > 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} Child${booking.children > 1 ? 'ren' : ''}` : ''}</td></tr>
        <tr style="border-top:1px solid rgba(201,168,108,0.12);"><td style="padding:10px 0;color:#c9a86c;font-weight:bold;">Total</td><td style="text-align:right;color:#c9a86c;font-weight:bold;font-size:16px;">PKR ${booking.totalAmount?.toLocaleString()}</td></tr>
      </table>
    </div>
    
    <p>Our concierge team will be in touch shortly to personalize your stay. If you have any special requests, please don't hesitate to contact us.</p>
    <p style="color:#8a7a6a;font-size:12px;margin-top:24px;">Check-in: 2:00 PM · Check-out: 12:00 PM</p>
  `;

  try {
    await transporter.sendMail({
      from: FROM,
      to: booking.email,
      bcc: 'dhmalik045@gmail.com',
      subject: `Booking Confirmed — Oasis BaseCamp Katpana (#${booking.id})`,
      html: baseTemplate(content),
    });
    console.log(`📧 Booking confirmation sent to ${booking.email} and team`);
  } catch (err) {
    console.error('❌ Email send failed:', err.message);
  }
}

export async function sendContactNotification(contact) {
  const content = `
    <h2 style="font-family:Georgia,serif;color:#e8d9c0;font-size:22px;margin:0 0 8px;">New Contact Message</h2>
    <div style="width:40px;height:2px;background:#c9a86c;margin-bottom:20px;"></div>
    <table style="width:100%;font-size:13px;color:#c8b898;">
      <tr><td style="padding:6px 0;color:#8a7a6a;width:100px;">From</td><td>${contact.name}</td></tr>
      <tr><td style="padding:6px 0;color:#8a7a6a;">Email</td><td>${contact.email}</td></tr>
      <tr><td style="padding:6px 0;color:#8a7a6a;">Phone</td><td>${contact.phone || 'Not provided'}</td></tr>
      <tr><td style="padding:6px 0;color:#8a7a6a;">Subject</td><td>${contact.subject}</td></tr>
    </table>
    <div style="background:#0f0d0a;border:1px solid rgba(201,168,108,0.12);padding:16px;margin:16px 0;">
      <p style="margin:0;white-space:pre-wrap;">${contact.message}</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: FROM,
      to: process.env.SMTP_USER, // Send to admin email
      subject: `[Contact] ${contact.subject} — from ${contact.name}`,
      html: baseTemplate(content),
    });
    console.log(`📧 Contact notification sent to admin`);
  } catch (err) {
    console.error('❌ Email send failed:', err.message);
  }
}

export async function sendWelcomeEmail(user) {
  const content = `
    <h2 style="font-family:Georgia,serif;color:#e8d9c0;font-size:22px;margin:0 0 8px;">Welcome to Oasis</h2>
    <div style="width:40px;height:2px;background:#c9a86c;margin-bottom:20px;"></div>
    <p>Dear <strong>${user.firstName} ${user.lastName}</strong>,</p>
    <p>Welcome to the Oasis family. Your account has been created successfully.</p>
    <p>As a registered member, you enjoy:</p>
    <ul style="color:#9a8a7a;padding-left:20px;">
      <li style="margin-bottom:8px;">Exclusive member-only rates</li>
      <li style="margin-bottom:8px;">Priority booking & early access to offers</li>
      <li style="margin-bottom:8px;">Personalized stay preferences</li>
      <li style="margin-bottom:8px;">Faster checkout experience</li>
    </ul>
    <p>We look forward to welcoming you at Oasis BaseCamp Katpana.</p>
  `;

  try {
    await transporter.sendMail({
      from: FROM,
      to: user.email,
      subject: 'Welcome to Oasis BaseCamp Katpana',
      html: baseTemplate(content),
    });
    console.log(`📧 Welcome email sent to ${user.email}`);
  } catch (err) {
    console.error('❌ Email send failed:', err.message);
  }
}

export async function sendPasswordResetEmail(email, resetToken) {
  const resetLink = `${process.env.CORS_ORIGIN}/reset-password?token=${resetToken}`;
  const content = `
    <h2 style="font-family:Georgia,serif;color:#e8d9c0;font-size:22px;margin:0 0 8px;">Password Reset</h2>
    <div style="width:40px;height:2px;background:#c9a86c;margin-bottom:20px;"></div>
    <p>We received a request to reset your password. Click the button below to create a new password:</p>
    <div style="text-align:center;margin:24px 0;">
      <a href="${resetLink}" style="display:inline-block;background:#c9a86c;color:#0f0d0a;padding:12px 32px;text-decoration:none;font-size:13px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">Reset Password</a>
    </div>
    <p style="color:#8a7a6a;font-size:12px;">If you did not request this, you can safely ignore this email. The link will expire in 1 hour.</p>
  `;

  try {
    await transporter.sendMail({
      from: FROM,
      to: email,
      subject: 'Password Reset — Oasis BaseCamp Katpana',
      html: baseTemplate(content),
    });
    console.log(`📧 Password reset email sent to ${email}`);
  } catch (err) {
    console.error('❌ Email send failed:', err.message);
  }
}

export async function sendNewsletterWelcome(email) {
  const content = `
    <h2 style="font-family:Georgia,serif;color:#e8d9c0;font-size:22px;margin:0 0 8px;">You're In</h2>
    <div style="width:40px;height:2px;background:#c9a86c;margin-bottom:20px;"></div>
    <p>Thank you for subscribing to the Oasis newsletter.</p>
    <p>You'll be the first to know about:</p>
    <ul style="color:#9a8a7a;padding-left:20px;">
      <li style="margin-bottom:8px;">Seasonal packages & exclusive rates</li>
      <li style="margin-bottom:8px;">New dining experiences & events</li>
      <li style="margin-bottom:8px;">Travel inspiration from Gilgit-Baltistan</li>
    </ul>
    <p style="color:#8a7a6a;font-size:12px;margin-top:24px;">You can unsubscribe at any time.</p>
  `;

  try {
    await transporter.sendMail({
      from: FROM,
      to: email,
      subject: 'Welcome to Oasis Newsletter',
      html: baseTemplate(content),
    });
  } catch (err) {
    console.error('❌ Email send failed:', err.message);
  }
}

export default transporter;
