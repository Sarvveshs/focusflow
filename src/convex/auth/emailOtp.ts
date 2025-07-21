"use node";

import { Email } from "@convex-dev/auth/providers/Email";
import { Resend } from "resend";

export default Email({
  id: "resend-otp",
  maxAge: 60 * 10, // 10 minutes
  sendVerificationRequest: async ({ identifier: email, url, provider }) => {
    const code = url.split("=").pop();
    
    // For development, log the code to console as backup
    if (process.env.NODE_ENV === "development") {
      console.log(`🔐 Verification code for ${email}: ${code}`);
    }
    
    // Send email using Resend
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      
      const { data, error } = await resend.emails.send({
        from: 'Prodflix <noreply@prodflix.com>',
        to: [email],
        subject: 'Your Prodflix Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #111827; color: white; border-radius: 8px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #dc2626; font-size: 32px; margin: 0;">PRODFLIX</h1>
              <p style="color: #9ca3af; margin: 10px 0;">Your Netflix-style productivity platform</p>
            </div>
            
            <div style="background-color: #1f2937; padding: 30px; border-radius: 8px; text-align: center;">
              <h2 style="color: white; margin-bottom: 20px;">Your Verification Code</h2>
              <div style="background-color: #374151; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #dc2626;">${code}</span>
              </div>
              <p style="color: #9ca3af; margin: 20px 0;">Enter this code in Prodflix to complete your sign-in.</p>
              <p style="color: #6b7280; font-size: 14px;">This code will expire in 10 minutes.</p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #374151;">
              <p style="color: #6b7280; font-size: 12px;">
                If you didn't request this code, you can safely ignore this email.
              </p>
            </div>
          </div>
        `,
        text: `Your Prodflix verification code is: ${code}\n\nThis code will expire in 10 minutes.\n\nIf you didn't request this code, you can safely ignore this email.`
      });

      if (error) {
        console.error('Resend error:', error);
        throw new Error('Failed to send email');
      }

      console.log('Email sent successfully:', data);
      // Return void as expected by the type
      return;
    } catch (error) {
      console.error('Email sending failed:', error);
      // In development, still log to console as fallback
      if (process.env.NODE_ENV === "development") {
        console.log(`📧 Email failed, but code is: ${code}`);
      }
      throw error;
    }
  },
});