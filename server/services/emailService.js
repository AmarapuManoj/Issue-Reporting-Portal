const nodemailer = require("nodemailer");
const { Resend } = require("resend");
const EmailSettings = require("../models/EmailSettings");

function replaceVariables(template, variables) {
    if (!template) return "";
    let content = template;
    content = content.replace(/{{name}}/g, variables.name || "");
    content = content.replace(/{{title}}/g, variables.title || "");
    content = content.replace(/{{status}}/g, variables.status || "");
    content = content.replace(/\r?\n/g, "<br>");
    return content;
}

async function getTransporter() {
    const settings = await EmailSettings.findOne();
    if (!settings || !settings.emailNotificationsEnabled) {
        return { transporter: null, settings: null };
    }

    if (!settings.smtpHost || !settings.senderEmail || !settings.appPassword) {
        return { transporter: null, settings };
    }

    const transporter = nodemailer.createTransport({
        host: settings.smtpHost,
        port: settings.smtpPort || 587,
        secure: settings.smtpPort === 465,
        auth: {
            user: settings.senderEmail,
            pass: settings.appPassword,
        },
    });

    return { transporter, settings };
}

function getHtmlTemplate(titleHeader, bodyText, issueDetails) {
    const statusColors = {
        "Open": "#2563eb",
        "In Progress": "#ea580c",
        "Resolved": "#16a34a",
    };
    
    const statusColor = statusColors[issueDetails.status] || "#4b5563";

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${titleHeader}</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background-color: #f8fafc;
                margin: 0;
                padding: 0;
                color: #334155;
            }
            .container {
                max-width: 600px;
                margin: 40px auto;
                background-color: #ffffff;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                border: 1px solid #e2e8f0;
            }
            .header {
                background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
                color: #ffffff;
                padding: 30px 24px;
                text-align: center;
            }
            .header h1 {
                margin: 0;
                font-size: 24px;
                font-weight: 700;
                letter-spacing: 0.5px;
            }
            .content {
                padding: 32px 24px;
                line-height: 1.6;
            }
            .greeting {
                font-size: 16px;
                margin-top: 0;
                margin-bottom: 16px;
            }
            .message {
                font-size: 15px;
                color: #475569;
                margin-bottom: 24px;
            }
            .details-card {
                background-color: #f1f5f9;
                border-left: 4px solid ${statusColor};
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 24px;
            }
            .details-title {
                font-size: 14px;
                text-transform: uppercase;
                letter-spacing: 1px;
                color: #64748b;
                margin-top: 0;
                margin-bottom: 12px;
                font-weight: 600;
            }
            .details-grid {
                display: grid;
                gap: 8px;
            }
            .details-row {
                display: flex;
                font-size: 14px;
            }
            .details-label {
                width: 100px;
                font-weight: 600;
                color: #475569;
            }
            .details-val {
                flex: 1;
                color: #1e293b;
            }
            .status-badge {
                display: inline-block;
                padding: 2px 8px;
                border-radius: 9999px;
                font-size: 12px;
                font-weight: 600;
                color: white;
                background-color: ${statusColor};
            }
            .footer {
                background-color: #f8fafc;
                padding: 20px 24px;
                text-align: center;
                border-top: 1px solid #e2e8f0;
                font-size: 12px;
                color: #94a3b8;
            }
            .footer p {
                margin: 4px 0;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Issue Reporting Portal</h1>
            </div>
            <div class="content">
                <div class="message">
                    ${bodyText}
                </div>
                
                <div class="details-card">
                    <div class="details-title">Issue Details</div>
                    <div class="details-grid">
                        <div class="details-row">
                            <span class="details-label">Title:</span>
                            <span class="details-val">${issueDetails.title}</span>
                        </div>
                        <div class="details-row">
                            <span class="details-label">Priority:</span>
                            <span class="details-val">${issueDetails.priority}</span>
                        </div>
                        <div class="details-row">
                            <span class="details-label">Status:</span>
                            <span class="details-val">
                                <span class="status-badge">${issueDetails.status}</span>
                            </span>
                        </div>
                        <div class="details-row">
                            <span class="details-label">Updated:</span>
                            <span class="details-val">${new Date().toLocaleString()}</span>
                        </div>
                    </div>
                </div>
                <div style="margin-top: 24px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 24px;">
                    <p style="font-size: 14px; color: #475569; margin-top: 0; margin-bottom: 16px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
                        To track progress and view complete issue details, please log in to the Issue Reporting Portal.
                    </p>
                    <a href="http://localhost:5173/login" style="background-color: #2563eb; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block; font-size: 14px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
                        View Issue Portal
                    </a>
                </div>
            </div>
            <div class="footer">
                <p>This is an automated notification. Please do not reply to this email.</p>
                <p>&copy; ${new Date().getFullYear()} Issue Reporting Portal. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    `;
}

async function sendNotification({ to, subject, bodyText, issueDetails, eventToggleName }) {
    try {
        const settings = await EmailSettings.findOne();
        if (!settings) {
            console.log("[EmailService] No EmailSettings found in database.");
            return;
        }
        console.log(`[EmailService] emailNotificationsEnabled: ${settings.emailNotificationsEnabled}, ${eventToggleName}: ${settings[eventToggleName]}`);
        if (!settings.emailNotificationsEnabled) {
            console.log("[EmailService] Email notifications are globally disabled.");
            return;
        }

        if (!settings[eventToggleName]) {
            console.log(`[EmailService] Notification trigger '${eventToggleName}' is disabled.`);
            return;
        }

        const html = getHtmlTemplate(subject, bodyText, issueDetails);
        const provider = (settings.emailProvider || "").toLowerCase();

        console.log(`[EmailService] Selected Provider: ${settings.emailProvider}`);
        console.log(`[EmailService] Sender Email: ${provider === "resend" ? settings.resendSenderEmail : settings.senderEmail}`);
        console.log(`[EmailService] Recipient Email: ${to}`);
        console.log(`[EmailService] Notification Type: ${eventToggleName}`);

        if (provider === "resend") {
            if (!settings.resendApiKey || !settings.resendSenderEmail) {
                console.error("[EmailService] Resend configuration is incomplete (missing API key or Sender Email).");
                return;
            }
            const resend = new Resend(settings.resendApiKey);
            console.log("[EmailService] Executing Resend API send request...");
            const { data, error } = await resend.emails.send({
                from: settings.resendSenderEmail,
                to,
                subject,
                html,
            });
            console.log("[EmailService] Resend response data:", data);
            console.log("[EmailService] Resend response errors:", error);
        } else {
            const { transporter } = await getTransporter();
            if (!transporter) {
                console.error("[EmailService] SMTP transporter not configured (missing host, senderEmail, or appPassword).");
                return;
            }
            console.log("[EmailService] Verifying SMTP transporter connection...");
            const verifyResult = await transporter.verify();
            console.log("[EmailService] SMTP transporter result:", verifyResult);
            
            const mailOptions = {
                from: `"Issue Portal" <${settings.senderEmail}>`,
                to,
                subject,
                html,
            };
            console.log("[EmailService] Sending SMTP email...");
            const info = await transporter.sendMail(mailOptions);
            console.log("[EmailService] SMTP sendMail result:", info);
        }
    } catch (error) {
        console.error("[EmailService] General error sending notification:", error.message);
        console.error(error);
    }
}

async function sendIssueCreatedEmail(issue, user) {
    if (!user || !user.email) return;
    const settings = await EmailSettings.findOne();
    const template = settings ? settings.issueCreatedTemplate : "Hello {{name}},\n\nYour issue has been successfully submitted and registered in the Issue Reporting Portal.\n\nIssue Details:\n• Title: {{title}}\n• Current Status: Open\n\nOur team will review your issue and provide updates as progress is made.\n\nThank you,\nIssue Reporting Portal Team";
    
    const bodyText = replaceVariables(template, {
        name: user.name,
        title: issue.title,
        status: issue.status,
    });

    await sendNotification({
        to: user.email,
        subject: `[New Issue Created] ${issue.title}`,
        bodyText,
        issueDetails: {
            title: issue.title,
            priority: issue.priority,
            status: issue.status,
        },
        eventToggleName: "notifyIssueCreated",
    });
}

async function sendIssueAssignedEmail(issue, employee) {
    if (!employee || !employee.email) return;
    const settings = await EmailSettings.findOne();
    const template = settings ? settings.issueAssignedTemplate : "Hello {{name}},\n\nA new issue has been assigned to you for review and resolution.\n\nIssue Details:\n• Title: {{title}}\n• Status: {{status}}\n\nPlease log in to the portal to review the issue and take the necessary action.\n\nRegards,\nIssue Reporting Portal Team";

    const bodyText = replaceVariables(template, {
        name: employee.name,
        title: issue.title,
        status: issue.status,
    });

    await sendNotification({
        to: employee.email,
        subject: `[Issue Assigned] ${issue.title}`,
        bodyText,
        issueDetails: {
            title: issue.title,
            priority: issue.priority,
            status: issue.status,
        },
        eventToggleName: "notifyIssueAssigned",
    });
}

async function sendStatusUpdatedEmail(issue, user) {
    if (!user || !user.email) return;
    const settings = await EmailSettings.findOne();
    const template = settings ? settings.statusUpdatedTemplate : "Hello {{name}},\n\nThe status of your reported issue has been updated.\n\nIssue Details:\n• Title: {{title}}\n• New Status: {{status}}\n\nPlease log in to the portal for more details.\n\nThank you,\nIssue Reporting Portal Team";

    const bodyText = replaceVariables(template, {
        name: user.name,
        title: issue.title,
        status: issue.status,
    });

    await sendNotification({
        to: user.email,
        subject: `[Status Update] ${issue.title} -> ${issue.status}`,
        bodyText,
        issueDetails: {
            title: issue.title,
            priority: issue.priority,
            status: issue.status,
        },
        eventToggleName: "notifyStatusUpdated",
    });
}

async function sendIssueResolvedEmail(issue, user) {
    if (!user || !user.email) return;
    const settings = await EmailSettings.findOne();
    const template = settings ? settings.issueResolvedTemplate : "Hello {{name}},\n\nWe are pleased to inform you that your reported issue has been resolved.\n\nIssue Details:\n• Title: {{title}}\n\nIf the issue persists, please create a follow-up issue or contact the administrator.\n\nThank you for using the Issue Reporting Portal.\n\nRegards,\nIssue Reporting Portal Team";

    const bodyText = replaceVariables(template, {
        name: user.name,
        title: issue.title,
        status: issue.status,
    });

    await sendNotification({
        to: user.email,
        subject: `[Issue Resolved] ${issue.title}`,
        bodyText,
        issueDetails: {
            title: issue.title,
            priority: issue.priority,
            status: issue.status,
        },
        eventToggleName: "notifyIssueResolved",
    });
}

async function sendAdminOtpEmail(user, otp) {
    if (!user || !user.email) return;
    const settings = await EmailSettings.findOne();
    const subject = "Admin Login Verification Code";
    const bodyText = `Hello Admin,<br><br>Your verification code is:<br><br><div style="font-family: monospace; font-size: 28px; font-weight: bold; background-color: #f1f5f9; padding: 15px; border-radius: 8px; text-align: center; letter-spacing: 5px; color: #1e293b; margin: 15px 0;">${otp}</div><br>This code will expire in 5 minutes.<br><br>If you did not attempt to login, please ignore this email.<br><br>Regards,<br>Issue Reporting Portal Team`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background-color: #f8fafc;
                margin: 0;
                padding: 0;
                color: #334155;
            }
            .container {
                max-width: 600px;
                margin: 40px auto;
                background-color: #ffffff;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                border: 1px solid #e2e8f0;
            }
            .header {
                background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
                color: #ffffff;
                padding: 30px 24px;
                text-align: center;
            }
            .header h1 {
                margin: 0;
                font-size: 24px;
                font-weight: 700;
                letter-spacing: 0.5px;
            }
            .content {
                padding: 32px 24px;
                line-height: 1.6;
            }
            .message {
                font-size: 15px;
                color: #475569;
                margin-bottom: 24px;
            }
            .footer {
                background-color: #f8fafc;
                padding: 20px 24px;
                text-align: center;
                border-top: 1px solid #e2e8f0;
                font-size: 12px;
                color: #94a3b8;
            }
            .footer p {
                margin: 4px 0;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Issue Reporting Portal</h1>
            </div>
            <div class="content">
                <div class="message">
                    ${bodyText}
                </div>
            </div>
            <div class="footer">
                <p>This is an automated notification. Please do not reply to this email.</p>
                <p>&copy; ${new Date().getFullYear()} Issue Reporting Portal. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    `;

    if (!settings) {
        return;
    }

    const provider = (settings.emailProvider || "").toLowerCase();

    if (provider === "resend") {
        if (!settings.resendApiKey || !settings.resendSenderEmail) {
            return;
        }
        const resend = new Resend(settings.resendApiKey);
        await resend.emails.send({
            from: settings.resendSenderEmail,
            to: user.email,
            subject,
            html,
        });
    } else {
        const { transporter } = await getTransporter();
        if (!transporter) {
            return;
        }
        const mailOptions = {
            from: `"Issue Portal" <${settings.senderEmail}>`,
            to: user.email,
            subject,
            html,
        };
        await transporter.sendMail(mailOptions);
    }
}

module.exports = {
    sendIssueCreatedEmail,
    sendIssueAssignedEmail,
    sendStatusUpdatedEmail,
    sendIssueResolvedEmail,
    sendAdminOtpEmail,
};
