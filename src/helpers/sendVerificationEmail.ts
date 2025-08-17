import { resend } from "@/lib/resend";
import VerificationEmail from "../../emails/VerificationEmail";

export async function sendVerificationEmail(
  email: string,
  username: string,
  verifyCode: string
): Promise<{ success: boolean; message?: string }> {
  try {
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Email Verification",
      react: VerificationEmail({ username, otp: verifyCode }),
    });

    return { success: true };
  } catch (emailError) {
    console.error(`Error sending verification email to ${email}:`, emailError);
    return {
      success: false,
      message: "Failed to send email. Please try again later.",
    };
  }
}
