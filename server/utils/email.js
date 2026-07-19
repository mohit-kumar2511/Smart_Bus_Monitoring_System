const dns = require('dns');
// Force IPv4 first to prevent SMTP connection errors (ENETUNREACH) on hosts like Render
if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

exports.sendVerificationEmail = async (toEmail, verificationToken) => {
  const verifyLink = `${process.env.BASE_URL}/verify-email?token=${verificationToken}`;
  
  const mailOptions = {
    from: `"SBMS Transport Portal" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'SBMS Admin Account Verification',
    html: `
      <h2>Verify your SBMS Admin Account</h2>
      <p>You have been registered as an administrator for the Smart Bus Monitoring System.</p>
      <p>Please click the link below to verify your email and set your permanent password:</p>
      <a href="${verifyLink}" style="display:inline-block;background:#0d9488;color:#fff;padding:10px 20px;text-decoration:none;border-radius:5px;font-weight:bold;">Verify Account</a>
      <p style="margin-top:20px;font-size:12px;color:#777;">This link will expire in 24 hours.</p>
    `
  };

  await transporter.sendMail(mailOptions);
};

exports.sendVerificationOTP = async (toEmail, otp) => {
  const mailOptions = {
    from: `"SBMS Transport Portal" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'SBMS Admin Verification Code',
    html: `
      <h2>Verify your SBMS Admin Account</h2>
      <p>You have been registered as an administrator for the Smart Bus Monitoring System.</p>
      <p>Your one-time verification code (OTP) is:</p>
      <div style="font-size: 28px; font-weight: bold; color: #0d9488; letter-spacing: 4px; margin: 20px 0;">${otp}</div>
      <p style="font-size:12px;color:#777;">This OTP will expire in 10 minutes.</p>
    `
  };

  await transporter.sendMail(mailOptions);
};

exports.sendPasswordResetOTP = async (toEmail, otp) => {
  const mailOptions = {
    from: `"SBMS Transport Portal" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'SBMS Password Reset Code',
    html: `
      <h2>Reset your SBMS Password</h2>
      <p>A password reset request has been received for your admin account.</p>
      <p>Your one-time password reset code (OTP) is:</p>
      <div style="font-size: 28px; font-weight: bold; color: #e11d48; letter-spacing: 4px; margin: 20px 0;">${otp}</div>
      <p style="font-size:12px;color:#777;">This OTP will expire in 10 minutes. If you did not request this, please ignore this email.</p>
    `
  };

  await transporter.sendMail(mailOptions);
};

exports.sendGuardCredentialsEmail = async (toEmail, name, guardId, password) => {
  const mailOptions = {
    from: `"SBMS Transport Portal" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Welcome to SBMS - Your Guard Account Credentials',
    html: `
      <h2>Congratulations ${name}!</h2>
      <p>Welcome to the Smart Bus Monitoring System (SBMS) team.</p>
      <p>Your security guard account has been successfully created. You can log in using the details below:</p>
      <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; font-family: sans-serif; margin: 20px 0; border: 1px solid #cbd5e1;">
        <p style="margin: 5px 0;"><strong>Login Link:</strong> <a href="${process.env.BASE_URL}/login/guard">${process.env.BASE_URL}/login/guard</a></p>
        <p style="margin: 5px 0;"><strong>Guard ID:</strong> <span style="font-family: monospace; font-size: 16px; font-weight: bold; color: #0f172a;">${guardId}</span></p>
        <p style="margin: 5px 0;"><strong>Password:</strong> <span style="font-family: monospace; font-size: 16px; font-weight: bold; color: #0f172a;">${password}</span></p>
      </div>
      <p style="font-size: 12px; color: #64748b;">Please keep these credentials secure. You will need them for gate-side logging and shifts monitoring.</p>
    `
  };

  await transporter.sendMail(mailOptions);
};

exports.sendBusOverloadAlertEmail = async (adminEmail, busNumber, driverName, driverMobile, capacity, occupancy) => {
  const extraPassengers = occupancy - capacity;
  
  const mailOptions = {
    from: `"SBMS Security Alerts" <${process.env.EMAIL_USER}>`,
    to: adminEmail,
    subject: `⚠️ OVERLOAD ALERT: Bus ${busNumber} Exceeded Capacity`,
    html: `
      <div style="border: 2px solid #ef4444; border-radius: 16px; padding: 25px; font-family: sans-serif; max-width: 600px;">
        <div style="background: #fee2e2; border-radius: 12px; padding: 15px; text-align: center; margin-bottom: 20px; border: 1px solid #fca5a5;">
          <h2 style="color: #991b1b; margin: 0; font-size: 22px;">⚠️ OVERLOAD WARNING: CAPACITY EXCEEDED</h2>
        </div>
        
        <p style="font-size: 16px; color: #1e293b; line-height: 1.6;">
          An overload status was logged for a bus under your administration. Details are listed below:
        </p>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background: #f8fafc;">
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Bus Number (ID)</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-size: 16px; font-weight: bold; color: #0f172a;">${busNumber}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Driver Name</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${driverName || 'Unassigned'}</td>
          </tr>
          <tr style="background: #f8fafc;">
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Driver Mobile</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${driverMobile || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #475569;">Defined Capacity</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${capacity} seats</td>
          </tr>
          <tr style="background: #fee2e2;">
            <td style="padding: 10px; border-bottom: 1px solid #fca5a5; font-weight: bold; color: #991b1b;">Logged Occupancy</td>
            <td style="padding: 10px; border-bottom: 1px solid #fca5a5; font-weight: bold; color: #991b1b;">${occupancy} passengers</td>
          </tr>
          <tr style="background: #fecaca;">
            <td style="padding: 10px; border-bottom: 1px solid #ef4444; font-weight: bold; color: #991b1b;">Extra Passengers</td>
            <td style="padding: 10px; border-bottom: 1px solid #ef4444; font-weight: bold; font-size: 16px; color: #b91c1c;">+ ${extraPassengers} students</td>
          </tr>
        </table>

        <p style="font-size: 12px; color: #64748b; margin-top: 25px;">
          This security alert was automatically generated by SBMS Gate Monitoring.
        </p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};