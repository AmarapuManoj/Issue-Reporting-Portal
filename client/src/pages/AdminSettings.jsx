import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import AdminLayout from "../components/AdminLayout";
import api from "../services/api";
import useSEO from "../services/useSEO";

function AdminSettings() {
  useSEO({
    title: "Branding Settings",
    description: "Manage organizational branding settings, portal title names, custom logos, and dashboard colors."
  });
  const [portalName, setPortalName] = useState(
    localStorage.getItem("portalName") ||
    "Issue Reporting Portal"
  );
  const [themeColor, setThemeColor] =
    useState(
      localStorage.getItem("themeColor") ||
      "Blue"
    );
  const [sidebarTheme, setSidebarTheme] =
    useState(
      localStorage.getItem("sidebarTheme") ||
      "Dark"
    );
  const [name, setName] = useState(
    localStorage.getItem("userName") || ""
  );
  const [email, setEmail] = useState(
    localStorage.getItem("userEmail") || ""
  );
  const [currentPassword, setCurrentPassword] =
    useState("");
  const [newPassword, setNewPassword] =
    useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");
  const [logo, setLogo] = useState(
    localStorage.getItem("portalLogo") || ""
  );

  useEffect(() => {
    api.get("/email-settings")
      .then((res) => {
        if (res.data.portalLogo) {
          setLogo(res.data.portalLogo);
        }
        if (res.data.portalName) {
          setPortalName(res.data.portalName);
        }
      })
      .catch(() => {});
  }, []);
  const saveBranding = async () => {
    localStorage.setItem(
      "portalName",
      portalName
    );
    localStorage.setItem(
      "portalLogo",
      logo
    );
    localStorage.setItem(
      "themeColor",
      themeColor
    );
    localStorage.setItem(
      "sidebarTheme",
      sidebarTheme
    );
    if (logo) {
      localStorage.setItem(
        "portalLogo",
        logo
      );
    }
    try {
      await api.put("/email-settings", {
        portalName,
        portalLogo: logo,
      });
    } catch (err) {
      console.error(err);
    }
    console.log("Saved Theme:", themeColor);
    console.log("Saved Sidebar:", sidebarTheme);
    toast.success(
      "Settings Saved Successfully"
    );
    window.location.reload();
  };
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      localStorage.setItem(
        "portalLogo",
        reader.result
      );
      setLogo(reader.result);
    };
    reader.readAsDataURL(file);
  };
  const handleProfileUpdate = async () => {
    try {
      const userId =
        localStorage.getItem("userId");
      await api.put(
        `/auth/profile/${userId}`,
        {
          name,
          email,
        }
      );
      localStorage.setItem(
        "userName",
        name
      );
      localStorage.setItem(
        "userEmail",
        email
      );
      toast.success(
        "Profile Updated Successfully"
      );
      window.location.reload();
    } catch (error) {
      toast.error(
        "Failed To Update Profile"
      );
    }
  };
  const handlePasswordUpdate = async () => {
    if (
      newPassword !== confirmPassword
    ) {
      toast.error(
        "Passwords Do Not Match"
      );
      return;
    }
    try {
      const userId =
        localStorage.getItem("userId");
      await api.put(
        `/auth/change-password/${userId}`,
        {
          currentPassword,
          newPassword,
        }
      );
      toast.success(
        "Password Updated Successfully"
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(
        "Current Password Incorrect"
      );
    }
  };
  return (
    <AdminLayout>
      <h1 className="text-3xl sm:text-4xl font-bold mb-8">
        Settings
      </h1>
      <div className="space-y-8">
        <div className="bg-white p-6 sm:p-8 rounded-xl shadow">
          <h2 className="text-2xl font-semibold mb-5">
            Organization Settings
          </h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="settings-portal-name" className="block mb-2 font-medium">
                Portal Name
              </label>
              <input
                id="settings-portal-name"
                type="text"
                value={portalName}
                onChange={(e) =>
                  setPortalName(
                    e.target.value
                  )
                }
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>
            <div>
              <label htmlFor="settings-logo" className="block mb-2 font-medium">
                Logo
              </label>
              <input
                id="settings-logo"
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="w-full border rounded-lg px-4 py-3"
              />
              {logo && (
                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-2">
                    Logo Preview
                  </p>
                  <img
                    src={logo}
                    alt="Logo Preview"
                    className="h-16 object-contain border rounded-lg p-2"
                  />
                </div>
              )}
            </div>
            <button
              onClick={saveBranding}
              className="w-full sm:w-auto bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold"
            >
              Save Changes
            </button>
          </div>
        </div>
        <div className="bg-white p-6 sm:p-8 rounded-xl shadow">
          <h2 className="text-2xl font-semibold mb-5">
            Appearance Settings
          </h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="settings-theme-color" className="block mb-2 font-medium">
                Theme Color
              </label>
              <select
                id="settings-theme-color"
                value={themeColor}
                onChange={(e) =>
                  setThemeColor(
                    e.target.value
                  )
                }
                className="w-full border rounded-lg px-4 py-3 text-slate-800"
              >
                <option>Blue</option>
                <option>Green</option>
                <option>Purple</option>
                <option>Red</option>
              </select>
            </div>
            <div>
              <label htmlFor="settings-sidebar-theme" className="block mb-2 font-medium">
                Sidebar Theme
              </label>
              <select
                id="settings-sidebar-theme"
                value={sidebarTheme}
                onChange={(e) =>
                  setSidebarTheme(
                    e.target.value
                  )
                }
                className="w-full border rounded-lg px-4 py-3 text-slate-800"
              >
                <option>Dark</option>
                <option>Black</option>
                <option>Gray</option>
              </select>
            </div>
          </div>
          <button
            onClick={saveBranding}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg mt-4"
          >
            Save Appearance
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminSettings;