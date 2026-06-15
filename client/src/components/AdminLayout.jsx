import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    ClipboardList,
    Settings,
    LogOut,
    Mail,
    Menu,
    X,
} from "lucide-react";

function AdminLayout({ children }) {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [portalName, setPortalName] = useState(localStorage.getItem("portalName") || "Issue Reporting Portal");
    const [logoSrc, setLogoSrc] = useState(
        (() => {
            const portalLogo = localStorage.getItem("portalLogo");
            return (portalLogo && portalLogo !== "null" && portalLogo !== "undefined") ? portalLogo : "/favicon.svg";
        })()
    );

    useEffect(() => {
        fetch("http://localhost:5000/api/email-settings")
            .then((res) => res.json())
            .then((data) => {
                if (data.portalLogo) {
                    localStorage.setItem("portalLogo", data.portalLogo);
                    setLogoSrc(data.portalLogo);
                }
                if (data.portalName) {
                    localStorage.setItem("portalName", data.portalName);
                    setPortalName(data.portalName);
                }
            })
            .catch(() => {});
    }, []);

    const userName = localStorage.getItem("userName") || "Admin";
    const initials = userName
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase();
    
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("role");
        navigate("/admin");
        window.location.reload();
    };

    const themeColor = localStorage.getItem("themeColor") || "Blue";
    const titleColor =
        themeColor === "Green"
            ? "text-green-600"
            : themeColor === "Purple"
                ? "text-purple-600"
                : themeColor === "Red"
                    ? "text-red-600"
                    : "text-blue-600";

    const sidebarTheme = localStorage.getItem("sidebarTheme") || "Dark";
    const sidebarClass =
        sidebarTheme === "Black"
            ? "bg-black"
            : sidebarTheme === "Gray"
                ? "bg-gray-800"
                : "bg-slate-900";

    return (
        <div className="min-h-screen bg-gray-100 flex relative">
            {isSidebarOpen && (
                <div 
                    onClick={() => setIsSidebarOpen(false)} 
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                />
            )}

            <aside className={`fixed left-0 top-0 z-40 w-64 h-screen text-white flex flex-col transition-transform duration-300 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 ${sidebarClass}`}>
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <img
                            src={logoSrc}
                            alt="Portal Logo"
                            className="h-10 w-10 object-contain rounded flex-shrink-0"
                        />
                        <div className="min-w-0">
                            <div className="text-xl font-bold truncate">
                                Issue Portal
                            </div>
                            <p className="text-xs text-slate-400 truncate">
                                Administrator Console
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsSidebarOpen(false)} 
                        className="lg:hidden text-slate-400 hover:text-white ml-2 flex-shrink-0"
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>
                <nav aria-label="Admin Sidebar Navigation" className="flex-1 p-4 space-y-2 overflow-y-auto">
                    <button
                        onClick={() => {
                            navigate("/admin-dashboard");
                            setIsSidebarOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800"
                    >
                        <LayoutDashboard size={18} />
                        Dashboard
                    </button>
                    <button
                        onClick={() => {
                            navigate("/admin-employees");
                            setIsSidebarOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800"
                    >
                        <Users size={18} />
                        Employees
                    </button>
                    <button
                        onClick={() => {
                            navigate("/admin-issues");
                            setIsSidebarOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800"
                    >
                        <ClipboardList size={18} />
                        Issues
                    </button>
                    <button
                        onClick={() => {
                            navigate("/admin-settings");
                            setIsSidebarOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800"
                    >
                        <Settings size={18} />
                        Settings
                    </button>
                    <button
                        onClick={() => {
                            navigate("/admin-account");
                            setIsSidebarOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800"
                    >
                        <Settings size={18} />
                        Admin Settings
                    </button>
                    <button
                        onClick={() => {
                            navigate("/admin-email-notifications");
                            setIsSidebarOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800"
                    >
                        <Mail size={18} />
                        Email Notifications
                    </button>
                </nav>
                <div className="p-4 border-t border-slate-700">
                    <button
                        onClick={handleLogout}
                        className="w-full bg-red-500 hover:bg-red-600 py-3 rounded-lg"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
                <header className="fixed top-0 left-0 lg:left-64 right-0 bg-white shadow-sm px-4 sm:px-8 py-4 flex justify-between items-center z-20">
                    <div className="flex items-center gap-3 min-w-0">
                        <button 
                            onClick={() => setIsSidebarOpen(true)} 
                            className="lg:hidden text-slate-600 hover:text-slate-800 flex-shrink-0"
                            aria-label="Open sidebar"
                        >
                            <Menu size={24} />
                        </button>
                        <h2 className={`font-semibold text-base sm:text-xl truncate ${titleColor}`}>
                            {portalName}
                        </h2>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                        <div className="hidden sm:block text-right">
                            <p className="font-semibold text-sm sm:text-base text-slate-800 truncate max-w-[120px] sm:max-w-none">
                                {userName}
                            </p>
                            <p className="text-[10px] sm:text-xs text-slate-500">
                                Administrator
                            </p>
                        </div>
                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                            {initials}
                        </div>
                    </div>
                </header>
                <main className="flex-1 px-4 pb-4 sm:px-8 sm:pb-8 pt-24 min-h-screen">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;