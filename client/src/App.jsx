import { BrowserRouter, Routes, Route } from "react-router-dom";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateIssue from "./pages/CreateIssue";
import IssueList from "./pages/IssueList";
import IssueDetails from "./pages/IssueDetails";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import Profile from "./pages/Profile";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminEmployees from "./pages/AdminEmployees";
import AdminIssues from "./pages/AdminIssues";
import AdminSettings from "./pages/AdminSettings";
import AdminIssueDetails from "./pages/AdminIssueDetails";
import AdminAccount from "./pages/AdminAccountSettings";
import AdminEmailNotifications from "./pages/AdminEmailNotifications";
import AdminVerifyOtp from "./pages/AdminVerifyOtp";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/create" element={<ProtectedRoute><CreateIssue /></ProtectedRoute>} />
        <Route path="/issues" element={<ProtectedRoute><IssueList /></ProtectedRoute>} />
        <Route path="/issue/:id" element={<ProtectedRoute><IssueDetails /></ProtectedRoute>} />
        <Route path="/admin" element={<PublicRoute><AdminLogin /></PublicRoute>} />
        <Route path="/admin/verify-otp" element={<PublicRoute><AdminVerifyOtp /></PublicRoute>} />
        <Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin-employees" element={<ProtectedRoute><AdminEmployees /></ProtectedRoute>} />
        <Route path="/admin-issues" element={<ProtectedRoute><AdminIssues /></ProtectedRoute>} />
        <Route path="/admin-settings" element={<ProtectedRoute><AdminSettings /></ProtectedRoute>} />
        <Route path="/admin-issue/:id" element={<ProtectedRoute><AdminIssueDetails /></ProtectedRoute>} />
        <Route path="/admin-account" element={<ProtectedRoute><AdminAccount /></ProtectedRoute>} />
        <Route path="/admin-email-notifications" element={<ProtectedRoute><AdminEmailNotifications /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;