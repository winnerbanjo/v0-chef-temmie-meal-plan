import { db } from "@/lib/db"
import { emailLogs } from "@/lib/db/schema"
import { transporter } from "./email/transporter";

// Parse "Name <email@domain>" or use env values as a fallback.
function parseSender(): string {
  const raw = process.env.EMAIL_FROM?.trim()

  if (raw) {
    return raw
  }

  const name = process.env.MAIL_FROM_NAME || "Chef Temmie"
  const email = process.env.MAIL_FROM_EMAIL || "hello@cheftemmie.com"

  return `"${name}" <${email}>`
}


type SendArgs = {
  to: string
  subject: string
  html: string
  type: string
  metadata?: Record<string, unknown>
}





export async function sendEmail({
  to,
  subject,
  html,
  type,
  metadata,
}: SendArgs) {
  let status: "sent" | "failed" = "sent";

  try {
    if (!transporter) {
      console.log(`[email:mock] to=${to} subject="${subject}"`);
    } else {
      await transporter.sendMail({
        from: parseSender(),
        to,
        subject,
        html,
      });

      console.log("[email:sent]", {
        to,
        subject,
        type,
      });
    }
  } catch (err: any) {
    status = "failed";

    console.log("[email:error]", {
      message: err?.message,
      code: err?.code,
      status: err?.response?.status,
      response: err?.response?.data,
    });
  }

  try {
    await db.insert(emailLogs).values({
      email: to,
      type,
      status,
      metadata: metadata ?? null,
    });
  } catch (err) {
    console.log("[email:log-error]", err);
  }

  return { status };
}

const baseStyle = `font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f8f9fc;padding:32px;color:#252c38`
const card = `max-width:520px;margin:0 auto;background:#ffffff;border-radius:4px;padding:32px;border:1px solid #e8eaf0`
const btn = `display:inline-block;background:#005bc0;color:#ffffff;text-decoration:none;padding:14px 26px;border-radius:2px;font-weight:600;letter-spacing:0.04em;margin-top:20px`
const brand = `font-family:Georgia,'Times New Roman',serif;color:#07366d`

export function purchaseConfirmationEmail(
  fullName: string,
  purchaseLink: string,
  planName = "Chef Temmie Student Meal Plan",
) {
  const safeName = escapeHtml(planName)
  return {
    subject: `Your ${planName} request is confirmed`,
    html: `<div style="${baseStyle}"><div style="${card}">
      <p style="margin:0 0 22px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#005bc0">Chef Temmie</p>
      <h1 style="${brand};font-size:28px;font-weight:400;margin:0 0 16px;line-height:1.15">Your plan request is in.</h1>
      <p style="line-height:1.7;margin:0 0 10px">Hi ${escapeHtml(fullName)},</p>
      <p style="line-height:1.7;margin:0 0 10px">We have your request for the <strong>${safeName}</strong>.</p>
      <p style="line-height:1.7;margin:0">Verify your email with a one-time code to open the plan in your library:</p>
      <a href="${purchaseLink}" style="${btn}">Open my plans</a>
      <p style="line-height:1.6;margin:24px 0 0;color:#707887;font-size:13px">There is no checkout and no payment step. Your access stays linked to this email address.</p>
    </div></div>`,
  }
}

export function otpEmail(otp: string) {
  return {
    subject: "Your Chef Temmie access code",
    html: `<div style="${baseStyle}"><div style="${card}">
      <p style="margin:0 0 22px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#005bc0">Chef Temmie</p>
      <h1 style="${brand};font-size:26px;font-weight:400;margin:0 0 16px">Your access code</h1>
      <p style="line-height:1.7;margin:0 0 18px">Use the code below to open the plans linked to your email.</p>
      <div style="font-size:32px;font-weight:700;letter-spacing:8px;background:#f8f9fc;border:1px solid #e8eaf0;color:#07366d;text-align:center;padding:18px;border-radius:2px">${otp}</div>
      <p style="line-height:1.6;margin:18px 0 0;color:#707887;font-size:13px">This code expires in 10 minutes.</p>
    </div></div>`,
  }
}

export function broadcastEmail(subject: string, body: string) {
  return {
    subject,
    html: `<div style="${baseStyle}"><div style="${card}">
      <h1 style="font-size:20px;margin:0 0 16px">${escapeHtml(subject)}</h1>
      <div style="line-height:1.6;white-space:pre-wrap">${escapeHtml(body)}</div>
    </div></div>`,
  }
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}
