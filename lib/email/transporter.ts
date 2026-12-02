import { MailtrapClient } from "mailtrap"

// The bulk token is a full Mailtrap sending token; the API token in this
// project does not have send permission, so prefer the working one.
const token = process.env.MAILTRAP_BULK_TOKEN || process.env.MAILTRAP_API_TOKEN

if (!token) {
  console.warn("[email] No Mailtrap sending token is set. Emails will be mocked.")
}

/** Live transactional client. The bulk campaign worker is separate. */
export const mailtrapClient = token ? new MailtrapClient({ token }) : null

export const mailtrapSender = {
  name: process.env.MAIL_FROM_NAME || "Chef Temmie",
  email: process.env.MAIL_FROM_EMAIL || "hello@cheftemmie.com",
}
