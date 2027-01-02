
const nodemailer = require("nodemailer");
const AppError = require("../utils/appError");

const sendAgentInvitation = async ({ email, name, token }) => {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM,
    CLIENT_URL,
  } = process.env;

  if (
    !SMTP_HOST ||
    !SMTP_PORT ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !SMTP_FROM ||
    !CLIENT_URL
  ) {
    throw new AppError(
      "Email service is not configured",
      503,
      "EMAIL_SERVICE_UNAVAILABLE"
    );
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const activationLink =
    `${CLIENT_URL}/activate-agent?token=${encodeURIComponent(token)}`;

  await transporter.sendMail({
    from: SMTP_FROM,
    to: email,
    subject: "Your SwiftDrop Delivery Agent Invitation",

    text: `
Hello ${name},

Your SwiftDrop delivery agent application has been approved.

Please use the following link to activate your account and create your password:

${activationLink}

This invitation expires in 24 hours.

If you did not apply to become a delivery agent, please ignore this email.
`,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Welcome to SwiftDrop!</h2>

        <p>Hello ${name},</p>

        <p>Your delivery agent application has been approved.</p>

        <p>Activate your account and create your password using the link below:</p>

        <a href="${activationLink}"
           style="display:inline-block;padding:12px 20px;background:#2563eb;color:white;text-decoration:none;border-radius:6px;">
          Activate Account
        </a>

        <p>This invitation expires in 24 hours.</p>

        <p>If you did not apply to become a delivery agent, please ignore this email.</p>
      </div>
    `,
  });

  return true;
};

module.exports = {
  sendAgentInvitation,
};
