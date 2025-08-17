import {
  Font,
  Head,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface VerificationEmailProps {
  username: string;
  otp: string;
}

export default function VerificationEmail({
  username,
  otp,
}: VerificationEmailProps) {
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <title>Email Verification</title>
      <Preview>Verify your email address</Preview>
      <Font
        fontFamily="Arial"
        fallbackFontFamily={["Helvetica", "sans-serif"]}
      />
      <Section>
        <Text>Hello {username},</Text>
        <Text>Your verification code is: {otp}</Text>
        {/* <Button>Verify Email</Button> */}
      </Section>
    </Html>
  );
}
