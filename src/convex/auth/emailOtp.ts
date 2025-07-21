"use node";

import { Email } from "@convex-dev/auth/providers/Email";
import axios from "axios";
import { alphabet, generateRandomString } from "oslo/crypto";

export const emailOtp = Email({
  id: "email-otp",
  maxAge: 60 * 15, // 15 minutes
  // This function can be asynchronous
  generateVerificationToken() {
    return generateRandomString(6, alphabet("0-9"));
  },
  async sendVerificationRequest({ identifier: email, provider, token }) {
    try {
      // Send OTP to admin for manual review and forwarding
      await axios.post(
        "https://email.vly.ai/send_otp",
        {
          to: "ssssarvvesh@gmail.com", // Always send to admin
          otp: token,
          appName: "Prodflix Admin Review",
          fromName: "Prodflix System",
          subject: `New User Signup Request - ${email}`,
          // Custom message for admin review
          customMessage: `
            🔐 NEW USER SIGNUP REQUEST
            
            User Email: ${email}
            Verification Code: ${token}
            
            Please review this signup request and forward the verification code to the user if approved.
            
            To approve: Forward the code ${token} to ${email}
            To deny: Simply ignore this request
            
            This code expires in 15 minutes.
          `
        },
        {
          headers: {
            "x-api-key": "vlytothemoon2025",
          },
        },
      );
      
      console.log(`OTP ${token} sent to admin for user ${email}`);
    } catch (error) {
      console.error("Failed to send OTP to admin:", error);
      throw new Error(JSON.stringify(error));
    }
  },
});