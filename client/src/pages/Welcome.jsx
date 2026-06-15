import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import useSEO from "../services/useSEO";

function Welcome() {
  useSEO({
    title: "Welcome",
    description: "Welcome to the centralized Issue Reporting Portal. Report, track, and manage organization issues."
  });

  const [isMenuOpen, setIsMenuOpen] = useState(false);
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

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-slate-900 shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-5 flex justify-between items-center">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img
              src={logoSrc}
              alt="Portal Logo"
              className="h-8 w-8 sm:h-10 sm:w-10 object-contain rounded flex-shrink-0"
            />
            <span className="text-base sm:text-2xl font-bold text-white cursor-pointer truncate">
              {portalName}
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-5 bg-slate-800/50 px-8 py-3 rounded-full border border-slate-700">
            <a href="#home" className="text-white hover:text-blue-400 transition">
              Home
            </a>
            <span className="text-slate-500">|</span>
            <a href="#features" className="text-white hover:text-blue-400 transition">
              Features
            </a>
            <span className="text-slate-500">|</span>
            <a href="#workflow" className="text-white hover:text-blue-400 transition">
              Workflow
            </a>
            <span className="text-slate-500">|</span>
            <a href="#statistics" className="text-white hover:text-blue-400 transition">
              Statistics
            </a>
            <span className="text-slate-500">|</span>
            <a href="#contact" className="text-white hover:text-blue-400 transition">
              Contact
            </a>
          </div>
          <div className="hidden lg:flex items-center gap-2 sm:gap-4 flex-shrink-0">
            <Link
              to="/login"
              className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-2 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-base font-semibold transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-base font-semibold transition"
            >
              Register
            </Link>
          </div>
          <div className="flex lg:hidden items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white hover:text-blue-400 p-2 focus:outline-none"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        {isMenuOpen && (
          <div className="lg:hidden border-t border-slate-700 bg-slate-900 px-4 py-4 space-y-4">
            <div className="flex flex-col space-y-3">
              <a
                href="#home"
                onClick={() => setIsMenuOpen(false)}
                className="text-left text-white hover:text-blue-400 py-2 transition font-medium"
              >
                Home
              </a>
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="text-left text-white hover:text-blue-400 py-2 transition font-medium"
              >
                User Login
              </Link>
              <Link
                to="/register"
                onClick={() => setIsMenuOpen(false)}
                className="text-left text-white hover:text-blue-400 py-2 transition font-medium"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </nav>
      <main>
        <section id="home" className="scroll-mt-32 max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-24">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <div className="inline-flex items-center bg-blue-50/70 border border-blue-100 text-blue-700 px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide uppercase mb-6 max-w-full text-center">
              ENTERPRISE ISSUE MANAGEMENT PLATFORM
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-[40px] font-bold text-slate-900 leading-tight">
              Streamline Issue Resolution Across Your Organization
            </h1>
            <p className="text-sm sm:text-lg text-gray-600 mt-6 sm:mt-8 leading-relaxed">
              A centralized issue management platform designed to help teams
              report, prioritize, track and resolve operational issues through
              structured workflows, collaboration tools and complete activity
              visibility.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-8 sm:mt-10">
              <Link
                to="/register"
                className="w-full sm:w-auto text-center bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-xl transition"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto text-center border border-gray-300 hover:bg-gray-100 text-slate-800 px-7 py-3 rounded-xl transition"
              >
                Explore Platform
              </Link>
            </div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer">
            <div className="flex justify-between items-center mb-6 sm:mb-8">
              <div>
                <p className="text-gray-400 text-xs sm:text-sm uppercase tracking-wider font-semibold">
                  Issue Overview
                </p>
                <h3 className="text-xl sm:text-2xl font-bold mt-1 text-slate-800">
                  Workflow Insights
                </h3>
              </div>
              <div className="bg-green-50/80 border border-green-100 px-3 py-2 sm:px-4 sm:py-3 rounded-xl flex-shrink-0">
                <p className="text-green-600 text-xs font-semibold">
                  Resolution Rate
                </p>
                <p className="text-lg sm:text-2xl font-bold text-green-700 text-center mt-0.5">
                  92%
                </p>
              </div>
            </div>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between bg-slate-50 border border-slate-100/50 p-4 rounded-xl text-slate-700 text-sm sm:text-base">
                <span>Open Issues</span>
                <span className="font-bold text-blue-600">09</span>
              </div>
              <div className="flex justify-between bg-slate-50 border border-slate-100/50 p-4 rounded-xl text-slate-700 text-sm sm:text-base">
                <span>In Progress</span>
                <span className="font-bold text-orange-500">18</span>
              </div>
              <div className="flex justify-between bg-slate-50 border border-slate-100/50 p-4 rounded-xl text-slate-700 text-sm sm:text-base">
                <span>Resolved</span>
                <span className="font-bold text-green-600">98</span>
              </div>
              <div className="flex justify-between bg-slate-50 border border-slate-100/50 p-4 rounded-xl text-slate-800 font-semibold text-sm sm:text-base">
                <span>Total Issues</span>
                <span className="font-bold text-slate-900">125</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="features" className="scroll-mt-32 max-w-7xl mx-auto px-4 sm:px-8 pb-12 sm:pb-24">
        <div className="text-center mb-8 sm:mb-14">
          <div className="inline-block bg-blue-50 text-blue-700 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold mb-4">
            PLATFORM CAPABILITIES
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold text-slate-900">
            Everything Needed To Manage Issues Effectively
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-4 max-w-2xl mx-auto">
            A complete suite of capabilities designed to support issue
            reporting, tracking, collaboration and resolution management.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer">
            <h3 className="text-xl font-semibold mb-3">
              Issue Reporting
            </h3>
            <p className="text-gray-600">
              Create detailed issue reports with structured descriptions,
              priorities and workflow tracking.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer">
            <h3 className="text-xl font-semibold mb-3">
              Status Management
            </h3>
            <p className="text-gray-600">
              Monitor issue progression from Open to Resolution through
              real-time status updates.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer">
            <h3 className="text-xl font-semibold mb-3">
              Team Collaboration
            </h3>
            <p className="text-gray-600">
              Facilitate communication through comments, discussions and
              shared updates.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer">
            <h3 className="text-xl font-semibold mb-3">
              Priority Handling
            </h3>
            <p className="text-gray-600">
              Categorize issues using priority levels to ensure timely
              attention and resolution.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer">
            <h3 className="text-xl font-semibold mb-3">
              Activity Tracking
            </h3>
            <p className="text-gray-600">
              Maintain complete visibility into issue history and workflow
              activities.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-7 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer">
            <h3 className="text-xl font-semibold mb-3">
              Secure Authentication
            </h3>
            <p className="text-gray-600">
              Protected access and user authentication for secure issue
              management operations.
            </p>
          </div>
        </div>
      </section>
      <section id="workflow" className="scroll-mt-32 bg-white py-12 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center mb-8 sm:mb-14">
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900">
              How It Works
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-4">
              A streamlined workflow designed to ensure efficient issue
              resolution.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-50 p-6 rounded-2xl">
              <h3 className="font-bold text-xl mb-3">
                01. Report
              </h3>
              <p className="text-gray-600">
                Submit issue details and assign appropriate priority levels.
              </p>
            </div>
            <div className="bg-gray-50 p-6 rounded-2xl">
              <h3 className="font-bold text-xl mb-3">
                02. Track
              </h3>
              <p className="text-gray-600">
                Monitor issue status and workflow progression.
              </p>
            </div>
            <div className="bg-gray-50 p-6 rounded-2xl">
              <h3 className="font-bold text-xl mb-3">
                03. Collaborate
              </h3>
              <p className="text-gray-600">
                Communicate through updates, comments and discussions.
              </p>
            </div>
            <div className="bg-gray-50 p-6 rounded-2xl">
              <h3 className="font-bold text-xl mb-3">
                04. Resolve
              </h3>
              <p className="text-gray-600">
                Complete issue resolution while preserving activity history.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section id="statistics" className="scroll-mt-32 bg-slate-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-10 text-center">
            <div>
              <div className="text-3xl sm:text-5xl font-bold">500+</div>
              <p className="mt-3 text-xs sm:text-base text-gray-300">
                Issues Managed
              </p>
            </div>
            <div>
              <div className="text-3xl sm:text-5xl font-bold">92%</div>
              <p className="mt-3 text-xs sm:text-base text-gray-300">
                Resolution Rate
              </p>
            </div>
            <div>
              <div className="text-3xl sm:text-5xl font-bold">24/7</div>
              <p className="mt-3 text-xs sm:text-base text-gray-300">
                Monitoring
              </p>
            </div>
            <div>
              <div className="text-3xl sm:text-5xl font-bold">100%</div>
              <p className="mt-3 text-xs sm:text-base text-gray-300">
                Traceability
              </p>
            </div>
          </div>
        </div>
      </section>
      <section id="contact" className="scroll-mt-32 py-12 sm:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center">
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-slate-900">
            Ready To Improve Issue Management?
          </h2>
          <p className="text-sm sm:text-lg text-gray-600 mt-6">
            Designed for teams that need visibility, accountability and faster issue resolution.
            Start reporting, tracking and resolving issues through a
            centralized enterprise-ready platform.
          </p>
          <Link
            to="/register"
            className="w-full sm:w-auto inline-block mt-8 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl transition text-center"
          >
            Get Started
          </Link>
        </div>
      </section>
      </main>
      <footer className="bg-slate-950 text-gray-400 py-10">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <h3 className="text-white text-xl font-bold mb-3">
            Issue Reporting Portal
          </h3>
          <p className="mt-4 text-sm">
            © 2026 Issue Reporting Portal. All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Welcome;