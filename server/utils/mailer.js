const nodemailer = require('nodemailer');

/**
 * Gửi email mã OTP khôi phục mật khẩu qua Gmail SMTP.
 */
async function sendResetOtpEmail(toEmail, userName, otpCode) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SENDER_EMAIL || user;

  if (!user || !pass) {
    throw new Error('Máy chủ chưa cấu hình SMTP_USER / SMTP_PASS để gửi email.');
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: `"ATELIER Fashion" <${from}>`,
    to: toEmail,
    subject: 'Mã OTP khôi phục mật khẩu - ATELIER Fashion',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e5e5; border-radius: 12px;">
        <h2 style="margin: 0 0 12px; color: #1C1917; letter-spacing: 2px;">ATELIER</h2>
        <p>Xin chào <strong>${userName || 'Quý khách'}</strong>,</p>
        <p>Bạn vừa yêu cầu đặt lại mật khẩu tài khoản. Vui lòng sử dụng mã OTP dưới đây (có hiệu lực trong <strong>5 phút</strong>):</p>
        <div style="margin: 20px 0; padding: 16px; background: #FAFAF9; border: 1px dashed #725b38; border-radius: 8px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 8px; color: #1C1917;">
          ${otpCode}
        </div>
        <p style="font-size: 13px; color: #57534e;">Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.</p>
      </div>
    `
  });
}

module.exports = { sendResetOtpEmail };
