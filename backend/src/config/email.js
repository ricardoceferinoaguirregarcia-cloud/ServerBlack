const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html, text }) => {
  const mailOptions = {
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to,
    subject,
    html,
    text,
  };

  if (process.env.NODE_ENV === 'development') {
    console.log('[Email] Would send to:', to, 'Subject:', subject);
    return { messageId: 'dev-mode' };
  }

  return transporter.sendMail(mailOptions);
};

module.exports = { sendEmail };
