import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

function Navbar() {
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    
    const userName = localStorage.getItem("userName") || "User";
    const userEmail = localStorage.getItem("userEmail") || "user@example.com";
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
    
    const initials = userName
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase();

    const handleLogout = () => {
        const role = localStorage.getItem("role");
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("role");
        if (role === "admin") {
            navigate("/admin", {
                replace: true,
            });
        } else {
            navigate("/login", {
                replace: true,
            });
        }
        window.location.reload();
    };

    return (
        <div className="bg-slate-900 border-b border-slate-700 shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <img
                        src={logoSrc}
                        alt="Logo"
                        className="h-8 w-8 sm:h-10 sm:w-10 object-contain rounded flex-shrink-0"
                    />
                    <h1 
                        onClick={() => navigate("/dashboard")}
                        className="text-lg sm:text-2xl font-bold text-white cursor-pointer"
                    >
                        {portalName}
                    </h1>
                </div>

                <div className="hidden lg:flex items-center gap-6 bg-slate-800/60 backdrop-blur-sm px-8 py-3 rounded-full border border-slate-700">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="text-white hover:text-blue-400 transition cursor-pointer"
                    >
                        Dashboard
                    </button>
                    <span className="text-slate-500">|</span>
                    <button
                        onClick={() => navigate("/create")}
                        className="text-white hover:text-blue-400 transition cursor-pointer"
                    >
                        Create Issue
                    </button>
                    <span className="text-slate-500">|</span>
                    <button
                        onClick={() => navigate("/issues")}
                        className="text-white hover:text-blue-400 transition cursor-pointer"
                    >
                        Issues
                    </button>
                </div>

                <div className="hidden lg:flex items-center gap-5">
                    <div
                        onClick={() => navigate("/profile")}
                        className="flex items-center gap-3 cursor-pointer relative"
                    >
                        <div className="text-right">
                            <p className="font-semibold text-white">
                                {userName}
                            </p>
                        </div>
                        <div className="w-11 h-11 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                            {initials}
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleLogout();
                            }}
                            className="bg-red-500 hover:bg-red-600 transition text-white px-4 py-2 rounded-xl"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                <div className="flex lg:hidden items-center gap-3">
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="text-white hover:text-blue-400 p-2"
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {isMenuOpen && (
                <div className="lg:hidden border-t border-slate-700 bg-slate-900 px-4 py-4 space-y-4">
                    <div className="flex flex-col space-y-3">
                        <button
                            onClick={() => {
                                navigate("/dashboard");
                                setIsMenuOpen(false);
                            }}
                            className="text-left text-white hover:text-blue-400 py-2 transition"
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={() => {
                                navigate("/create");
                                setIsMenuOpen(false);
                            }}
                            className="text-left text-white hover:text-blue-400 py-2 transition"
                        >
                            Create Issue
                        </button>
                        <button
                            onClick={() => {
                                navigate("/issues");
                                setIsMenuOpen(false);
                            }}
                            className="text-left text-white hover:text-blue-400 py-2 transition"
                        >
                            Issues
                        </button>
                        <button
                            onClick={() => {
                                navigate("/profile");
                                setIsMenuOpen(false);
                            }}
                            className="text-left text-white hover:text-blue-400 py-2 transition"
                        >
                            Profile
                        </button>
                    </div>
                    <div className="border-t border-slate-700 pt-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                                {initials}
                            </div>
                            <div className="text-left min-w-0">
                                <p className="font-semibold text-white truncate text-sm">
                                    {userName}
                                </p>
                                <p className="text-xs text-slate-400 truncate">
                                    {userEmail}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="bg-red-500 hover:bg-red-600 transition text-white px-4 py-2 rounded-xl text-sm"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Navbar;