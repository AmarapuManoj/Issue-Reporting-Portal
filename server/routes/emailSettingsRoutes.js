const express = require("express");
const router = express.Router();
const EmailSettings = require("../models/EmailSettings");

router.get("/", async (req, res) => {
    try {
        let settings = await EmailSettings.findOne();

        if (!settings) {
            settings = await EmailSettings.create({});
        }

        const settingsObj = settings.toObject();
        if (settingsObj.appPassword) {
            settingsObj.appPassword = "••••••••••••••••";
        }
        if (settingsObj.resendApiKey) {
            settingsObj.resendApiKey = "••••••••••••••••";
        }
        res.json(settingsObj);
    } catch (error) {
        res.status(500).json(error);
    }
});

router.put("/", async (req, res) => {
    try {
        let settings = await EmailSettings.findOne();
        const updateData = { ...req.body };

        if (updateData.appPassword === "••••••••••••••••" || !updateData.appPassword) {
            if (settings) {
                updateData.appPassword = settings.appPassword;
            } else {
                updateData.appPassword = "";
            }
        }

        if (updateData.resendApiKey === "••••••••••••••••" || !updateData.resendApiKey) {
            if (settings) {
                updateData.resendApiKey = settings.resendApiKey;
            } else {
                updateData.resendApiKey = "";
            }
        }

        if (updateData.emailNotificationsEnabled) {
            const provider = (updateData.emailProvider || "").toLowerCase();
            if (provider === "resend") {
                const keyToCheck = (updateData.resendApiKey === "••••••••••••••••" && settings) ? settings.resendApiKey : updateData.resendApiKey;
                if (!keyToCheck) {
                    return res.status(400).json({ message: "Resend API Key is required when Resend provider is enabled." });
                }
                if (!updateData.resendSenderEmail) {
                    return res.status(400).json({ message: "Resend Sender Email is required." });
                }
            } else {
                if (!updateData.smtpHost) {
                    return res.status(400).json({ message: "SMTP Host is required when SMTP provider is enabled." });
                }
                if (!updateData.smtpPort) {
                    return res.status(400).json({ message: "SMTP Port is required when SMTP provider is enabled." });
                }
                if (!updateData.senderEmail) {
                    return res.status(400).json({ message: "Sender Email is required." });
                }
                const passwordToCheck = (updateData.appPassword === "••••••••••••••••" && settings) ? settings.appPassword : updateData.appPassword;
                if (!passwordToCheck) {
                    return res.status(400).json({ message: "SMTP App Password is required when SMTP provider is enabled." });
                }
            }
        }

        if (!settings) {
            settings = await EmailSettings.create(updateData);
        } else {
            settings = await EmailSettings.findByIdAndUpdate(
                settings._id,
                updateData,
                { new: true }
            );
        }

        const settingsObj = settings.toObject();
        if (settingsObj.appPassword) {
            settingsObj.appPassword = "••••••••••••••••";
        }
        if (settingsObj.resendApiKey) {
            settingsObj.resendApiKey = "••••••••••••••••";
        }
        res.json(settingsObj);
    } catch (error) {
        res.status(500).json(error);
    }
});

router.get("/test", async (req, res) => {
    try {
        const settings = await EmailSettings.findOne();
        if (!settings) {
            return res.status(400).json({ success: false, message: "No EmailSettings found in database." });
        }

        const provider = (settings.emailProvider || "").toLowerCase();
        if (provider === "resend") {
            if (!settings.resendApiKey || !settings.resendSenderEmail) {
                return res.status(400).json({ 
                    success: false, 
                    message: "Resend API Key or Resend Sender Email is incomplete in database." 
                });
            }

            const { Resend } = require("resend");
            const resend = new Resend(settings.resendApiKey);
            const testHtml = `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
                    <div style="background-color: #10b981; color: white; padding: 20px; text-align: center;">
                        <h2>Resend Connection Test Succeed</h2>
                    </div>
                    <div style="padding: 24px; color: #334155; line-height: 1.5;">
                        <p>Hello,</p>
                        <p>This is a test email sent from the <strong>Issue Reporting Portal</strong> end-to-end debugging system using Resend.</p>
                        <p>Your Resend API configurations are fully verified and valid!</p>
                        <br>
                        <hr style="border: none; border-top: 1px solid #e2e8f0;">
                        <p style="font-size: 12px; color: #94a3b8;">Sent on ${new Date().toLocaleString()}</p>
                    </div>
                </div>
            `;

            const { data, error } = await resend.emails.send({
                from: settings.resendSenderEmail,
                to: settings.resendSenderEmail,
                subject: "[Issue Portal] Test Email - Resend API Fully Working",
                html: testHtml,
            });

            if (error) {
                console.error("[GET /test] Resend API error details:", error);
                let msg = error.message || "Resend API error";
                if (error.statusCode === 403 || msg.toLowerCase().includes("onboarding") || msg.toLowerCase().includes("verify")) {
                    msg += " (Make sure you use onboarding@resend.dev as sender or verify your domain)";
                }
                return res.status(400).json({ success: false, message: msg });
            }

            return res.json({ success: true, message: "Resend connection verified and test email sent successfully!" });
        }

        if (!settings.smtpHost || !settings.senderEmail || !settings.appPassword) {
            return res.status(400).json({ 
                success: false, 
                message: "SMTP Settings are incomplete in database.",
                settings: {
                    smtpHost: settings.smtpHost,
                    smtpPort: settings.smtpPort,
                    senderEmail: settings.senderEmail,
                    appPasswordPresent: !!settings.appPassword
                }
            });
        }

        const nodemailer = require("nodemailer");
        const transporter = nodemailer.createTransport({
            host: settings.smtpHost,
            port: settings.smtpPort || 587,
            secure: settings.smtpPort === 465,
            auth: {
                user: settings.senderEmail,
                pass: settings.appPassword,
            },
            connectionTimeout: 10000,
        });

        await transporter.verify();

        const htmlContent = `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
                <div style="background-color: #10b981; color: white; padding: 20px; text-align: center;">
                    <h2>SMTP Connection Test Succeed</h2>
                </div>
                <div style="padding: 24px; color: #334155; line-height: 1.5;">
                    <p>Hello,</p>
                    <p>This is a test email sent from the <strong>Issue Reporting Portal</strong> end-to-end debugging system.</p>
                    <p>Your SMTP configurations are fully verified and valid!</p>
                    <br>
                    <hr style="border: none; border-top: 1px solid #e2e8f0;">
                    <p style="font-size: 12px; color: #94a3b8;">Sent on ${new Date().toLocaleString()}</p>
                </div>
            </div>
        `;

        await transporter.sendMail({
            from: `"SMTP Verification" <${settings.senderEmail}>`,
            to: settings.senderEmail,
            subject: "[Issue Portal] Test Email - SMTP Fully Working",
            html: htmlContent,
        });

        res.json({ success: true, message: "SMTP connection verified and test email sent successfully!" });
    } catch (error) {
        console.error("GET /test SMTP verification failed:", error.message);
        console.error(error);
        res.status(500).json({ success: false, message: error.message, stack: error.stack });
    }
});

router.get("/debug", async (req, res) => {
    try {
        const settings = await EmailSettings.findOne();
        if (!settings) {
            return res.json({
                provider: "none",
                smtpConfigured: false,
                resendConfigured: false,
                notificationsEnabled: false,
                triggers: {},
                lastValidationResult: "No EmailSettings found in database."
            });
        }

        const smtpConfigured = !!(settings.smtpHost && settings.smtpPort && settings.senderEmail && settings.appPassword);
        const resendConfigured = !!(settings.resendApiKey && settings.resendSenderEmail);
        
        let lastValidationResult = "Not tested yet";
        const provider = (settings.emailProvider || "").toLowerCase();
        
        if (provider === "resend") {
            if (!resendConfigured) {
                lastValidationResult = "Resend configuration is incomplete.";
            } else {
                const { Resend } = require("resend");
                const resend = new Resend(settings.resendApiKey);
                try {
                    const { data, error } = await resend.emails.send({
                        from: settings.resendSenderEmail,
                        to: settings.resendSenderEmail,
                        subject: "[Issue Portal] Debug Connection Check",
                        html: "<p>Debug connection check</p>",
                    });
                    if (error) {
                        lastValidationResult = `Resend API Error: ${error.message} (status: ${error.statusCode})`;
                    } else {
                        lastValidationResult = `Resend connection successful. Message ID: ${data.id}`;
                    }
                } catch (e) {
                    lastValidationResult = `Resend Exception: ${e.message}`;
                }
            }
        } else {
            if (!smtpConfigured) {
                lastValidationResult = "SMTP configuration is incomplete.";
            } else {
                const nodemailer = require("nodemailer");
                const transporter = nodemailer.createTransport({
                    host: settings.smtpHost,
                    port: settings.smtpPort || 587,
                    secure: settings.smtpPort === 465,
                    auth: {
                        user: settings.senderEmail,
                        pass: settings.appPassword,
                    },
                    connectionTimeout: 5000,
                });
                try {
                    await transporter.verify();
                    lastValidationResult = "SMTP connection successful.";
                } catch (e) {
                    lastValidationResult = `SMTP Error: ${e.message}`;
                }
            }
        }

        res.json({
            provider: settings.emailProvider || "SMTP",
            smtpConfigured,
            resendConfigured,
            notificationsEnabled: settings.emailNotificationsEnabled,
            triggers: {
                notifyIssueCreated: settings.notifyIssueCreated,
                notifyIssueAssigned: settings.notifyIssueAssigned,
                notifyStatusUpdated: settings.notifyStatusUpdated,
                notifyIssueResolved: settings.notifyIssueResolved,
            },
            triggerSettings: {
                notifyIssueCreated: settings.notifyIssueCreated,
                notifyIssueAssigned: settings.notifyIssueAssigned,
                notifyStatusUpdated: settings.notifyStatusUpdated,
                notifyIssueResolved: settings.notifyIssueResolved,
            },
            lastValidationResult
        });
    } catch (error) {
        console.error("GET /debug failed:", error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;