import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import api from "../services/api";
import useSEO from "../services/useSEO";

function AdminEmailNotifications() {
    useSEO({
        title: "Email Notifications Settings",
        description: "Configure email notifications, SMTP settings, Resend API integrations, and email templates.",
    });

    const [settings, setSettings] = useState({
        emailNotificationsEnabled: true,
        smtpHost: "",
        smtpPort: 587,
        senderEmail: "",
        appPassword: "",
        emailProvider: "smtp",
        resendApiKey: "",
        resendSenderEmail: "onboarding@resend.dev",
        notifyIssueCreated: true,
        notifyIssueAssigned: true,
        notifyStatusUpdated: true,
        notifyIssueResolved: true,
        issueCreatedTemplate: "",
        issueAssignedTemplate: "",
        statusUpdatedTemplate: "",
        issueResolvedTemplate: "",
    });

    const [showSmtpPassword, setShowSmtpPassword] = useState(false);
    const [showResendKey, setShowResendKey] = useState(false);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("created");

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await api.get("/email-settings");
            let data = { ...res.data };

            const defaultCreated = "Hello {{name}},\n\nYour issue has been successfully submitted and registered in the Issue Reporting Portal.\n\nIssue Details:\n• Title: {{title}}\n• Current Status: Open\n\nOur team will review your issue and provide updates as progress is made.\n\nThank you,\nIssue Reporting Portal Team";
            const defaultAssigned = "Hello {{name}},\n\nA new issue has been assigned to you for review and resolution.\n\nIssue Details:\n• Title: {{title}}\n\nPlease log in to the portal to review the issue and take the necessary action.\n\nRegards,\nIssue Reporting Portal Team";
            const defaultUpdated = "Hello {{name}},\n\nThe status of your reported issue has been updated.\n\nIssue Details:\n• Title: {{title}}\n• New Status: {{status}}\n\nPlease log in to the portal for more details.\n\nThank you,\nIssue Reporting Portal Team";
            const defaultResolved = "Hello {{name}},\n\nWe are pleased to inform you that your reported issue has been resolved.\n\nIssue Details:\n• Title: {{title}}\n\nIf the issue persists, please create a follow-up issue or contact the administrator.\n\nThank you for using the Issue Reporting Portal.\n\nRegards,\nIssue Reporting Portal Team";

            if (!data.issueCreatedTemplate || data.issueCreatedTemplate.startsWith("Hello {{name}}, your issue")) {
                data.issueCreatedTemplate = defaultCreated;
            }
            if (!data.issueAssignedTemplate || data.issueAssignedTemplate.startsWith("Hello {{name}}, an issue")) {
                data.issueAssignedTemplate = defaultAssigned;
            }
            if (!data.statusUpdatedTemplate || data.statusUpdatedTemplate.startsWith("Hello {{name}}, the status")) {
                data.statusUpdatedTemplate = defaultUpdated;
            }
            if (!data.issueResolvedTemplate || data.issueResolvedTemplate.startsWith("Hello {{name}}, your issue")) {
                data.issueResolvedTemplate = defaultResolved;
            }

            setSettings(data);
        } catch (error) {
            toast.error("Failed to load email settings");
        }
    };

    const saveSettings = async () => {
        if (settings.emailNotificationsEnabled) {
            const provider = (settings.emailProvider || "").toLowerCase();
            if (provider === "resend") {
                if (!settings.resendApiKey) {
                    toast.error("Resend API Key is required.");
                    return;
                }
                if (!settings.resendSenderEmail) {
                    toast.error("Sender Email is required.");
                    return;
                }
            } else {
                if (!settings.smtpHost) {
                    toast.error("SMTP Host is required.");
                    return;
                }
                if (!settings.smtpPort) {
                    toast.error("SMTP Port is required.");
                    return;
                }
                if (!settings.senderEmail) {
                    toast.error("Sender Email is required.");
                    return;
                }
                if (!settings.appPassword) {
                    toast.error("SMTP App Password is required.");
                    return;
                }
            }
        }

        setSaving(true);
        try {
            const res = await api.put("/email-settings", settings);
            setSettings(res.data);
            toast.success("Email settings saved successfully");
        } catch (error) {
            const errMsg = error.response?.data?.message || "Failed to save settings";
            toast.error(errMsg);
        } finally {
            setSaving(false);
        }
    };

    return (
        <AdminLayout>
            <h1 className="text-3xl sm:text-4xl font-bold mb-8">
                Email Notifications
            </h1>

            <div className="space-y-8">
                <div className="bg-white p-6 sm:p-8 rounded-xl shadow">
                    <h2 className="text-2xl font-semibold mb-5">
                        General Settings
                    </h2>
                    <label htmlFor="emailNotificationsEnabled" className="flex items-center gap-3 font-medium cursor-pointer">
                        <input
                            id="emailNotificationsEnabled"
                            type="checkbox"
                            checked={settings.emailNotificationsEnabled}
                            onChange={(e) =>
                                setSettings({
                                    ...settings,
                                    emailNotificationsEnabled: e.target.checked,
                                })
                            }
                        />
                        Enable Automatic Email Notifications
                    </label>
                </div>

                <div className={`space-y-8 ${settings.emailNotificationsEnabled ? "" : "opacity-50 pointer-events-none select-none"}`}>
                    <div className="bg-white p-6 sm:p-8 rounded-xl shadow">
                        <h2 className="text-2xl font-semibold mb-5">
                            Email Provider Settings
                        </h2>

                        <div className="mb-6">
                            <span className="block mb-2 font-medium">
                                Select Provider
                            </span>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <label htmlFor="providerSmtp" className="flex items-center gap-2 font-medium cursor-pointer">
                                    <input
                                        id="providerSmtp"
                                        type="radio"
                                        name="emailProvider"
                                        checked={(settings.emailProvider || "").toLowerCase() === "smtp" || !settings.emailProvider}
                                        onChange={() =>
                                            setSettings({
                                                ...settings,
                                                emailProvider: "SMTP",
                                            })
                                        }
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                    />
                                    SMTP
                                </label>
                                <label htmlFor="providerResend" className="flex items-center gap-2 font-medium cursor-pointer">
                                    <input
                                        id="providerResend"
                                        type="radio"
                                        name="emailProvider"
                                        checked={(settings.emailProvider || "").toLowerCase() === "resend"}
                                        onChange={() =>
                                            setSettings({
                                                ...settings,
                                                emailProvider: "Resend",
                                            })
                                        }
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                    />
                                    Resend
                                </label>
                            </div>
                            <p className="text-sm text-gray-500 mt-2">
                                {(settings.emailProvider || "").toLowerCase() === "resend"
                                    ? "Resend: Modern transactional email service using API keys."
                                    : "SMTP: Traditional mail server configuration."}
                            </p>
                        </div>

                        {(settings.emailProvider || "").toLowerCase() === "resend" ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="resendSenderEmail" className="block mb-2 font-medium">
                                            Sender Email
                                        </label>
                                        <input
                                            id="resendSenderEmail"
                                            type="email"
                                            placeholder="onboarding@resend.dev"
                                            value={settings.resendSenderEmail || ""}
                                            onChange={(e) =>
                                                setSettings({
                                                    ...settings,
                                                    resendSenderEmail: e.target.value,
                                                })
                                            }
                                            className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="resendApiKey" className="block mb-2 font-medium">
                                            Resend API Key
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="resendApiKey"
                                                type={showResendKey ? "text" : "password"}
                                                placeholder={settings.resendApiKey ? "••••••••••••••••" : "re_..."}
                                                value={settings.resendApiKey || ""}
                                                onChange={(e) =>
                                                    setSettings({
                                                        ...settings,
                                                        resendApiKey: e.target.value,
                                                    })
                                                }
                                                className="w-full border rounded-lg px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowResendKey(!showResendKey)}
                                                aria-label={showResendKey ? "Hide Resend API Key" : "Show Resend API Key"}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                            >
                                                {showResendKey ? <EyeOff size={20} /> : <Eye size={20} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="smtpHost" className="block mb-2 font-medium">
                                            SMTP Host
                                        </label>
                                        <input
                                            id="smtpHost"
                                            type="text"
                                            placeholder="smtp.gmail.com"
                                            value={settings.smtpHost || ""}
                                            onChange={(e) =>
                                                setSettings({
                                                    ...settings,
                                                    smtpHost: e.target.value,
                                                })
                                            }
                                            className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="smtpPort" className="block mb-2 font-medium">
                                            SMTP Port
                                        </label>
                                        <input
                                            id="smtpPort"
                                            type="number"
                                            placeholder="587"
                                            value={settings.smtpPort || ""}
                                            onChange={(e) =>
                                                setSettings({
                                                    ...settings,
                                                    smtpPort: parseInt(e.target.value) || 0,
                                                })
                                            }
                                            className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="smtpSenderEmail" className="block mb-2 font-medium">
                                            Sender Email
                                        </label>
                                        <input
                                            id="smtpSenderEmail"
                                            type="email"
                                            placeholder="sender@example.com"
                                            value={settings.senderEmail || ""}
                                            onChange={(e) =>
                                                setSettings({
                                                    ...settings,
                                                    senderEmail: e.target.value,
                                                })
                                            }
                                            className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="smtpAppPassword" className="block mb-2 font-medium">
                                            SMTP App Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="smtpAppPassword"
                                                type={showSmtpPassword ? "text" : "password"}
                                                placeholder={settings.appPassword ? "••••••••••••••••" : "App Password"}
                                                value={settings.appPassword || ""}
                                                onChange={(e) =>
                                                    setSettings({
                                                        ...settings,
                                                        appPassword: e.target.value,
                                                    })
                                                }
                                                className="w-full border rounded-lg px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowSmtpPassword(!showSmtpPassword)}
                                                aria-label={showSmtpPassword ? "Hide SMTP App Password" : "Show SMTP App Password"}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                            >
                                                {showSmtpPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="bg-white p-6 sm:p-8 rounded-xl shadow">
                        <h2 className="text-2xl font-semibold mb-5">
                            Notification Events
                        </h2>
                        <div className="space-y-3">
                            <label htmlFor="notifyIssueCreated" className="flex items-center gap-3 font-medium cursor-pointer">
                                <input
                                    id="notifyIssueCreated"
                                    type="checkbox"
                                    checked={settings.notifyIssueCreated}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            notifyIssueCreated: e.target.checked,
                                        })
                                    }
                                />
                                Issue Created
                            </label>
                            <label htmlFor="notifyIssueAssigned" className="flex items-center gap-3 font-medium cursor-pointer">
                                <input
                                    id="notifyIssueAssigned"
                                    type="checkbox"
                                    checked={settings.notifyIssueAssigned}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            notifyIssueAssigned: e.target.checked,
                                        })
                                    }
                                />
                                Issue Assigned
                            </label>
                            <label htmlFor="notifyStatusUpdated" className="flex items-center gap-3 font-medium cursor-pointer">
                                <input
                                    id="notifyStatusUpdated"
                                    type="checkbox"
                                    checked={settings.notifyStatusUpdated}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            notifyStatusUpdated: e.target.checked,
                                        })
                                    }
                                />
                                Status Updated
                            </label>
                            <label htmlFor="notifyIssueResolved" className="flex items-center gap-3 font-medium cursor-pointer">
                                <input
                                    id="notifyIssueResolved"
                                    type="checkbox"
                                    checked={settings.notifyIssueResolved}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            notifyIssueResolved: e.target.checked,
                                        })
                                    }
                                />
                                Issue Resolved
                            </label>
                        </div>
                    </div>

                    <div role="tablist" aria-label="Email Templates" className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
                        <button
                            id="created-tab"
                            role="tab"
                            aria-selected={activeTab === "created"}
                            aria-controls="created-panel"
                            type="button"
                            onClick={() => setActiveTab("created")}
                            className={`px-3 py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-all border text-center ${
                                activeTab === "created"
                                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:text-gray-800"
                            }`}
                        >
                            Issue Created
                        </button>
                        <button
                            id="assigned-tab"
                            role="tab"
                            aria-selected={activeTab === "assigned"}
                            aria-controls="assigned-panel"
                            type="button"
                            onClick={() => setActiveTab("assigned")}
                            className={`px-3 py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-all border text-center ${
                                activeTab === "assigned"
                                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:text-gray-800"
                            }`}
                        >
                            Issue Assigned
                        </button>
                        <button
                            id="updated-tab"
                            role="tab"
                            aria-selected={activeTab === "updated"}
                            aria-controls="updated-panel"
                            type="button"
                            onClick={() => setActiveTab("updated")}
                            className={`px-3 py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-all border text-center ${
                                activeTab === "updated"
                                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:text-gray-800"
                            }`}
                        >
                            Status Updated
                        </button>
                        <button
                            id="resolved-tab"
                            role="tab"
                            aria-selected={activeTab === "resolved"}
                            aria-controls="resolved-panel"
                            type="button"
                            onClick={() => setActiveTab("resolved")}
                            className={`px-3 py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-all border text-center ${
                                activeTab === "resolved"
                                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:text-gray-800"
                            }`}
                        >
                            Issue Resolved
                        </button>
                    </div>

                    {activeTab === "created" && (
                        <div id="created-panel" role="tabpanel" aria-labelledby="created-tab" className="bg-white p-6 sm:p-8 rounded-xl shadow">
                            <h2 className="text-2xl font-semibold mb-2">
                                Issue Created Template
                            </h2>
                            <p className="text-sm text-gray-500 mb-5">
                                Sent to the creator when a new issue is submitted.
                            </p>
                            <div className="mb-6">
                                <label htmlFor="issueCreatedTemplate" className="block mb-2 font-medium">
                                    Template Body
                                </label>
                                <textarea
                                    id="issueCreatedTemplate"
                                    rows="8"
                                    value={settings.issueCreatedTemplate || ""}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            issueCreatedTemplate: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <span className="block mb-2 font-semibold text-sm text-gray-700">
                                    Available Variables
                                </span>
                                <div className="flex flex-wrap gap-2 text-sm font-mono">
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;name&#125;&#125;
                                    </span>
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;title&#125;&#125;
                                    </span>
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;status&#125;&#125;
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "assigned" && (
                        <div id="assigned-panel" role="tabpanel" aria-labelledby="assigned-tab" className="bg-white p-6 sm:p-8 rounded-xl shadow">
                            <h2 className="text-2xl font-semibold mb-2">
                                Issue Assigned Template
                            </h2>
                            <p className="text-sm text-gray-500 mb-5">
                                Sent when an issue is assigned to an employee.
                            </p>
                            <div className="mb-6">
                                <label htmlFor="issueAssignedTemplate" className="block mb-2 font-medium">
                                    Template Body
                                </label>
                                <textarea
                                    id="issueAssignedTemplate"
                                    rows="8"
                                    value={settings.issueAssignedTemplate || ""}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            issueAssignedTemplate: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <span className="block mb-2 font-semibold text-sm text-gray-700">
                                    Available Variables
                                </span>
                                <div className="flex flex-wrap gap-2 text-sm font-mono">
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;name&#125;&#125;
                                    </span>
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;title&#125;&#125;
                                    </span>
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;status&#125;&#125;
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "updated" && (
                        <div id="updated-panel" role="tabpanel" aria-labelledby="updated-tab" className="bg-white p-6 sm:p-8 rounded-xl shadow">
                            <h2 className="text-2xl font-semibold mb-2">
                                Status Updated Template
                            </h2>
                            <p className="text-sm text-gray-500 mb-5">
                                Sent to the creator when the issue status changes (excluding resolved).
                            </p>
                            <div className="mb-6">
                                <label htmlFor="statusUpdatedTemplate" className="block mb-2 font-medium">
                                    Template Body
                                </label>
                                <textarea
                                    id="statusUpdatedTemplate"
                                    rows="8"
                                    value={settings.statusUpdatedTemplate || ""}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            statusUpdatedTemplate: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <span className="block mb-2 font-semibold text-sm text-gray-700">
                                    Available Variables
                                </span>
                                <div className="flex flex-wrap gap-2 text-sm font-mono">
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;name&#125;&#125;
                                    </span>
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;title&#125;&#125;
                                    </span>
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;status&#125;&#125;
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "resolved" && (
                        <div id="resolved-panel" role="tabpanel" aria-labelledby="resolved-tab" className="bg-white p-6 sm:p-8 rounded-xl shadow">
                            <h2 className="text-2xl font-semibold mb-2">
                                Issue Resolved Template
                            </h2>
                            <p className="text-sm text-gray-500 mb-5">
                                Sent to the creator when the issue is resolved.
                            </p>
                            <div className="mb-6">
                                <label htmlFor="issueResolvedTemplate" className="block mb-2 font-medium">
                                    Template Body
                                </label>
                                <textarea
                                    id="issueResolvedTemplate"
                                    rows="8"
                                    value={settings.issueResolvedTemplate || ""}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            issueResolvedTemplate: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <span className="block mb-2 font-semibold text-sm text-gray-700">
                                    Available Variables
                                </span>
                                <div className="flex flex-wrap gap-2 text-sm font-mono">
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;name&#125;&#125;
                                    </span>
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;title&#125;&#125;
                                    </span>
                                    <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 select-all">
                                        &#123;&#123;status&#125;&#125;
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="pt-4">
                    <button
                        onClick={saveSettings}
                        disabled={saving}
                        className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition disabled:opacity-50"
                    >
                        {saving ? "Saving Changes..." : "Save Changes"}
                    </button>
                </div>
            </div>
        </AdminLayout>
    );
}

export default AdminEmailNotifications;