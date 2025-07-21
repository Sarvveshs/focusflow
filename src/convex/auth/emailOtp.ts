import { Email } from "@convex-dev/auth/providers/Email";

export default Email({
  id: "resend-otp",
  apiKey: process.env.AUTH_RESEND_KEY || "re_placeholder",
  from: process.env.AUTH_EMAIL_FROM_ADDRESS || "Prodflix <noreply@prodflix.com>",
  maxAge: 60 * 10, // 10 minutes
  sendVerificationRequest: async ({ identifier: email, url, provider }) => {
    const code = url.split("=").pop();
    
    // For development, we'll log the code to console
    if (process.env.NODE_ENV === "development") {
      console.log(`🔐 Verification code for ${email}: ${code}`);
    }
    
    // In production, this would send via email service
    // For now, we'll simulate successful sending
    return Promise.resolve();
  },
});