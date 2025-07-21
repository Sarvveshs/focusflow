"use node";

import { Email } from "@convex-dev/auth/providers/Email";

export default Email({
  id: "resend-otp",
  apiKey: "vlytothemoon2025",
  from: "Prodflix <noreply@prodflix.com>",
  maxAge: 60 * 10, // 10 minutes
  sendVerificationRequest: async ({ identifier: email, url, provider }) => {
    const code = url.split("=").pop();
    
    try {
      const response = await fetch(
        "https://email.vly.ai/send_otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": "vlytothemoon2025",
          },
          body: JSON.stringify({
            appName: "Prodflix",
            to: email,
            code: code,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Email sent successfully via vly.ai:", result);
    } catch (error) {
      console.error("Failed to send email via vly.ai:", error);
      // Log code to console as fallback
      console.log(`🔐 Verification code for ${email}: ${code}`);
      throw error;
    }
  },
});