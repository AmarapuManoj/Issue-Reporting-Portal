const mongoose = require("mongoose");

const EmailSettingsSchema = new mongoose.Schema(
    {
        portalLogo: {
            type: String,
            default: "",
        },
        portalName: {
            type: String,
            default: "Issue Reporting Portal",
        },
        emailNotificationsEnabled: {
            type: Boolean,
            default: true,
        },
        emailProvider: {
            type: String,
            enum: ["smtp", "resend", "SMTP", "Resend"],
            default: "SMTP",
        },
        resendApiKey: {
            type: String,
            default: "",
        },
        resendSenderEmail: {
            type: String,
            default: "onboarding@resend.dev",
        },
        smtpHost: {
            type: String,
            default: "smtp.gmail.com",
        },
        smtpPort: {
            type: Number,
            default: 587,
        },
        senderEmail: {
            type: String,
            default: "",
        },
        appPassword: {
            type: String,
            default: "",
        },
        notifyIssueCreated: {
            type: Boolean,
            default: true,
        },
        notifyIssueAssigned: {
            type: Boolean,
            default: true,
        },
        notifyStatusUpdated: {
            type: Boolean,
            default: true,
        },
        notifyIssueResolved: {
            type: Boolean,
            default: true,
        },
        issueCreatedTemplate: {
            type: String,
            default:
                "Hello {{name}}, your issue '{{title}}' has been created successfully.",
        },
        issueAssignedTemplate: {
            type: String,
            default:
                "Hello {{name}}, an issue '{{title}}' has been assigned to you.",
        },
        statusUpdatedTemplate: {
            type: String,
            default:
                "Hello {{name}}, the status of '{{title}}' has been updated to {{status}}.",
        },
        issueResolvedTemplate: {
            type: String,
            default:
                "Hello {{name}}, your issue '{{title}}' has been resolved.",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model(
    "EmailSettings",
    EmailSettingsSchema
);