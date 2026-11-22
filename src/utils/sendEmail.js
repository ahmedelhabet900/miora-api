

import { getOtpEmailHtml } from "./tempelet.js";
 
const sendEmail = async (email, subject, otp) => {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "MIORA", email: process.env.EMAIL_FROM },
      to: [{ email }],
      subject,
      htmlContent: getOtpEmailHtml(otp),
    }),
    signal: AbortSignal.timeout(10000),
  });
 
  if (!res.ok) {
    throw new Error(`Email failed: ${res.status} ${await res.text()}`);
  }
};
 
export default sendEmail;
 