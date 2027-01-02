require("dotenv").config();

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function testEmail() {
  try {
    await transporter.verify();

    console.log("SMTP connection successful!");

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: process.env.SMTP_USER,
      subject: "SwiftDrop SMTP Test",
      text: "Your SwiftDrop email service is working!",
    });

    console.log("Test email sent successfully!");
  } catch (error) {
    console.error("SMTP error:", error.message);
  }
}

testEmail();