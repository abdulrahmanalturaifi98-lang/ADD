import { Resend } from "resend";

function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[Email] RESEND_API_KEY is not configured");
    throw new Error("Email service not configured");
  }
  return new Resend(apiKey);
}

function getBaseUrl(): string {
  // AUTH_URL > NEXTAUTH_URL > fallback
  return (
    process.env.AUTH_URL ||
    process.env.NEXTAUTH_URL ||
    "https://wajbati.app"
  );
}

export async function sendPasswordResetEmail(
  email: string,
  token: string,
  userName: string
) {
  const baseUrl = getBaseUrl();
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;
  const fromEmail = process.env.FROM_EMAIL || "noreply@mail.wajbati.app";

  console.log("[Email] Sending password reset email to:", email);
  console.log("[Email] Reset URL:", resetUrl);
  console.log("[Email] From:", fromEmail);

  const resend = getResend();

  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: email,
    subject: "وجبتي - إعادة تعيين كلمة المرور",
    html: `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <style>
    body { margin: 0; padding: 0; background-color: #080d1a; font-family: 'Cairo', Arial, sans-serif; }
    .container { max-width: 500px; margin: 0 auto; padding: 40px 20px; }
    .card { background-color: #0f1629; border-radius: 16px; padding: 40px 30px; text-align: center; border: 1px solid #1e2d4a; }
    .logo { font-size: 32px; font-weight: 900; color: #00e5a0; margin-bottom: 8px; }
    .subtitle { color: #7a8db3; font-size: 14px; margin-bottom: 32px; }
    h2 { color: #e8f0fe; font-size: 20px; margin-bottom: 12px; }
    p { color: #7a8db3; font-size: 14px; line-height: 1.8; margin-bottom: 24px; }
    .btn { display: inline-block; background: linear-gradient(135deg, #00e5a0, #00aaff); color: #080d1a; padding: 14px 40px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 16px; }
    .footer { color: #7a8db3; font-size: 12px; margin-top: 32px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="logo">وجبتي 💪</div>
      <div class="subtitle">تتبع تغذية الرياضيين</div>
      <h2>مرحباً ${userName}!</h2>
      <p>لقد طلبت إعادة تعيين كلمة المرور الخاصة بحسابك. اضغط على الزر أدناه لتعيين كلمة مرور جديدة.</p>
      <a href="${resetUrl}" class="btn">تغيير كلمة المرور</a>
      <p class="footer">هذا الرابط صالح لمدة ساعة واحدة فقط.<br>إذا لم تطلب هذا، تجاهل هذه الرسالة.</p>
    </div>
  </div>
</body>
</html>
    `,
  });

  if (error) {
    console.error("[Email] Resend API error:", JSON.stringify(error));
    throw new Error(`Failed to send email: ${error.message}`);
  }

  console.log("[Email] Email sent successfully, id:", data?.id);
  return data;
}
