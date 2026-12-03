import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { updateUser } from "../api/users.api";
import { sendOtp, verifyOtp } from "../api/auth.api";
import { useTheme } from "../context/ThemeContext";
import {
  Sun,
  Moon,
  LogOut,
  UserRound,
  ShieldCheck,
  Bell,
  Save,
  Mail,
  Phone,
  LockKeyhole,
  KeyRound,
  Send,
  Settings as SettingsIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function Settings() {
  const { darkMode, setDarkMode } = useTheme();
  const navigate = useNavigate();

  const { user, updateUser: updateAuthUser, logout } = useAuth();

  const [userData, setUserData] = useState({
    id: "",
    name: "",
    email: "",
    phone: "",
  });

  const [securityData, setSecurityData] = useState({
    email: user?.email || "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    orderNotifications: true,
    productUpdates: false,
  });

  useEffect(() => {
    if (user) {
      setUserData({
        id: user._id || user.id || "",
        name: user.username || user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });

      setSecurityData((prev) => ({
        ...prev,
        email: user.email || "",
      }));
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    try {
      await updateUser(userData.id, {
        username: userData.name,
        email: userData.email,
        phone: userData.phone,
      });

      const updatedUser = {
        ...user,
        username: userData.name,
        email: userData.email,
        phone: userData.phone,
      };

      updateAuthUser(updatedUser);

      alert("Profile Updated Successfully");
    } catch (error) {
      console.error(error);
      alert("Failed To Update Profile");
    }
  };

  const handleSendOtp = async () => {
    try {
      await sendOtp(securityData.email);
      alert("OTP sent successfully");
    } catch (error) {
      console.log(error);
      console.log(error.response);
      console.log(error.response?.data);

      alert("Failed to send OTP");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (securityData.newPassword !== securityData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      await verifyOtp({
        email: securityData.email,
        otp: securityData.otp,
        newPassword: securityData.newPassword,
      });

      alert("Password changed successfully");

      setSecurityData({
        email: user?.email || "",
        otp: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error(error);
      alert("Failed to change password");
    }
  };

  const handleLogout = (e) => {
    e.preventDefault();
    console.log("Logging out...");

    if (logout) {
      logout();
    }

    localStorage.clear();
    navigate("/login");
  };

  const cardClass =
    "rounded-2xl border border-[#E0EAE3] bg-white p-5 shadow-sm transition-colors duration-300 dark:border-[#294B3E] dark:bg-[#10221D] sm:p-6";

  const inputClass =
    "w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] px-4 py-3 text-sm text-[#183B32] outline-none transition placeholder:text-[#9AA79F] focus:border-[#187A63] focus:ring-2 focus:ring-[#187A63]/15 dark:border-[#315044] dark:bg-[#0B1914] dark:text-white dark:placeholder:text-[#71877B] dark:focus:border-[#D6A85C] dark:focus:ring-[#D6A85C]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#385448] dark:text-[#C1D3C8]";

  const sectionTitle =
    "text-xl font-extrabold text-[#123C35] dark:text-white";

  const sectionDescription =
    "mt-1 text-sm text-[#829087] dark:text-[#9BAEA5]";

  const primaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#187A63] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#123C35] active:scale-[0.98] dark:bg-[#D6A85C] dark:text-[#123C35] dark:hover:bg-[#E5BD78]";

  const secondaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE8E0] bg-[#F7FAF8] px-4 py-2.5 text-sm font-bold text-[#187A63] transition hover:bg-[#E9F5EF] dark:border-[#315044] dark:bg-[#19382D] dark:text-[#D6A85C] dark:hover:bg-[#234638]";

  return (
    <main className="min-h-full space-y-6 bg-[#F4F7F5] p-4 text-[#183B32] transition-colors duration-300 dark:bg-[#080F0D] dark:text-[#F3F7F4] sm:p-6 lg:p-8">

      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#187A63] dark:text-[#D6A85C]">
            <SettingsIcon size={14} />
            Account Management
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#123C35] dark:text-white">
            Settings
          </h1>

          <p className="mt-2 text-sm text-[#829087] dark:text-[#9BAEA5]">
            Manage your profile, security, and preferences.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D7E8DE] bg-white text-[#187A63] shadow-sm dark:border-[#315044] dark:bg-[#10251F] dark:text-[#D6A85C]">
          <SettingsIcon size={23} />
        </div>
      </header>

      {/* Profile */}
      <section className={cardClass}>
        <div className="mb-6 flex items-center gap-3 border-b border-[#E8EEE9] pb-5 dark:border-[#29483D]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9F5EF] text-[#187A63] dark:bg-[#19382D] dark:text-[#D6A85C]">
            <UserRound size={21} />
          </div>

          <div>
            <h2 className={sectionTitle}>Profile Information</h2>
            <p className={sectionDescription}>
              Update your personal account details.
            </p>
          </div>
        </div>

        <form className="space-y-5" onSubmit={handleProfileSubmit}>
          <div>
            <label className={labelClass}>User Name</label>

            <div className="relative">
              <UserRound
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9A90] dark:text-[#8CA497]"
              />

              <input
                type="text"
                value={userData.name}
                onChange={(e) =>
                  setUserData({
                    ...userData,
                    name: e.target.value,
                  })
                }
                className={`${inputClass} pl-11`}
                placeholder="Enter your name"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Email Address</label>

            <div className="relative">
              <Mail
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9A90] dark:text-[#8CA497]"
              />

              <input
                type="email"
                value={userData.email}
                onChange={(e) =>
                  setUserData({
                    ...userData,
                    email: e.target.value,
                  })
                }
                className={`${inputClass} pl-11`}
                placeholder="Enter your email"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Phone Number</label>

            <div className="relative">
              <Phone
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9A90] dark:text-[#8CA497]"
              />

              <input
                type="tel"
                value={userData.phone}
                onChange={(e) =>
                  setUserData({
                    ...userData,
                    phone: e.target.value,
                  })
                }
                className={`${inputClass} pl-11`}
                placeholder="Enter your phone number"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-[#E8EEE9] pt-5 dark:border-[#29483D]">
            <button type="submit" className={primaryButton}>
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </form>
      </section>

      {/* Security */}
      <section className={cardClass}>
        <div className="mb-6 flex items-center gap-3 border-b border-[#E8EEE9] pb-5 dark:border-[#29483D]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F0E3] text-[#A77C35] dark:bg-[#3A3020] dark:text-[#D6A85C]">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className={sectionTitle}>Security</h2>
            <p className={sectionDescription}>
              Manage your password and account security.
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-5">
          <div>
            <label className={labelClass}>Email Address</label>

            <div className="relative">
              <Mail
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9A90] dark:text-[#8CA497]"
              />

              <input
                type="email"
                value={securityData.email}
                onChange={(e) =>
                  setSecurityData({
                    ...securityData,
                    email: e.target.value,
                  })
                }
                className={`${inputClass} pl-11`}
                placeholder="Enter your email"
              />
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={handleSendOtp}
              className={secondaryButton}
            >
              <Send size={15} />
              Send OTP Code
            </button>
          </div>

          <div>
            <label className={labelClass}>OTP Code</label>

            <div className="relative">
              <KeyRound
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9A90] dark:text-[#8CA497]"
              />

              <input
                type="text"
                value={securityData.otp}
                onChange={(e) =>
                  setSecurityData({
                    ...securityData,
                    otp: e.target.value,
                  })
                }
                className={`${inputClass} pl-11`}
                placeholder="Enter OTP code"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>New Password</label>

            <div className="relative">
              <LockKeyhole
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9A90] dark:text-[#8CA497]"
              />

              <input
                type="password"
                autoComplete="new-password"
                value={securityData.newPassword}
                onChange={(e) =>
                  setSecurityData({
                    ...securityData,
                    newPassword: e.target.value,
                  })
                }
                className={`${inputClass} pl-11`}
                placeholder="Enter new password"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Confirm Password</label>

            <div className="relative">
              <LockKeyhole
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9A90] dark:text-[#8CA497]"
              />

              <input
                type="password"
                autoComplete="new-password"
                value={securityData.confirmPassword}
                onChange={(e) =>
                  setSecurityData({
                    ...securityData,
                    confirmPassword: e.target.value,
                  })
                }
                className={`${inputClass} pl-11`}
                placeholder="Confirm new password"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-[#E8EEE9] pt-5 dark:border-[#29483D]">
            <button type="submit" className={primaryButton}>
              <LockKeyhole size={16} />
              Change Password
            </button>
          </div>
        </form>
      </section>

      {/* Notifications */}
      <section className={cardClass}>
        <div className="mb-6 flex items-center gap-3 border-b border-[#E8EEE9] pb-5 dark:border-[#29483D]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9F0F7] text-[#477CA8] dark:bg-[#1C3448] dark:text-[#8DB6D8]">
            <Bell size={21} />
          </div>

          <div>
            <h2 className={sectionTitle}>Notifications</h2>
            <p className={sectionDescription}>
              Choose which updates you want to receive.
            </p>
          </div>
        </div>

        <div className="space-y-1">
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl p-4 transition hover:bg-[#F7FAF8] dark:hover:bg-[#19352B]">
            <div>
              <p className="font-semibold text-[#183B32] dark:text-white">
                Email Notifications
              </p>
              <p className="mt-1 text-sm text-[#829087] dark:text-[#9BAEA5]">
                Receive updates by email.
              </p>
            </div>

            <input
              type="checkbox"
              checked={notifications.emailNotifications}
              onChange={() =>
                setNotifications({
                  ...notifications,
                  emailNotifications: !notifications.emailNotifications,
                })
              }
              className="h-5 w-5 shrink-0 cursor-pointer accent-[#187A63] dark:accent-[#D6A85C]"
            />
          </label>

          <div className="border-t border-[#E8EEE9] dark:border-[#29483D]" />

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl p-4 transition hover:bg-[#F7FAF8] dark:hover:bg-[#19352B]">
            <div>
              <p className="font-semibold text-[#183B32] dark:text-white">
                Order Notifications
              </p>
              <p className="mt-1 text-sm text-[#829087] dark:text-[#9BAEA5]">
                Notify me when orders are placed.
              </p>
            </div>

            <input
              type="checkbox"
              checked={notifications.orderNotifications}
              onChange={() =>
                setNotifications({
                  ...notifications,
                  orderNotifications: !notifications.orderNotifications,
                })
              }
              className="h-5 w-5 shrink-0 cursor-pointer accent-[#187A63] dark:accent-[#D6A85C]"
            />
          </label>

          <div className="border-t border-[#E8EEE9] dark:border-[#29483D]" />

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl p-4 transition hover:bg-[#F7FAF8] dark:hover:bg-[#19352B]">
            <div>
              <p className="font-semibold text-[#183B32] dark:text-white">
                Product Updates
              </p>
              <p className="mt-1 text-sm text-[#829087] dark:text-[#9BAEA5]">
                Receive product update alerts.
              </p>
            </div>

            <input
              type="checkbox"
              checked={notifications.productUpdates}
              onChange={() =>
                setNotifications({
                  ...notifications,
                  productUpdates: !notifications.productUpdates,
                })
              }
              className="h-5 w-5 shrink-0 cursor-pointer accent-[#187A63] dark:accent-[#D6A85C]"
            />
          </label>
        </div>
      </section>

      {/* Appearance */}
      <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F0E3] text-[#A77C35] dark:bg-[#3A3020] dark:text-[#D6A85C]">
              {darkMode ? <Moon size={21} /> : <Sun size={21} />}
            </div>

            <div>
              <h3 className="font-bold text-[#183B32] dark:text-white">
                Appearance
              </h3>
              <p className={sectionDescription}>
                Switch between light and dark theme.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label="Toggle dark mode"
            aria-pressed={darkMode}
            className="flex h-11 min-w-28 items-center justify-center gap-2 rounded-xl border border-[#DCE8E0] bg-[#F7FAF8] px-4 text-sm font-bold text-[#187A63] transition hover:bg-[#E9F5EF] dark:border-[#315044] dark:bg-[#19382D] dark:text-[#D6A85C] dark:hover:bg-[#234638]"
          >
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      </section>

      {/* Logout */}
      <section className="rounded-2xl border border-[#F0DCDC] bg-white p-5 shadow-sm transition-colors duration-300 dark:border-[#553333] dark:bg-[#211515] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FCECEC] text-[#C15D5D] dark:bg-[#492323] dark:text-[#F19A9A]">
              <LogOut size={21} />
            </div>

            <div>
              <h3 className="font-bold text-[#813D3D] dark:text-[#F2B0B0]">
                Logout
              </h3>
              <p className="mt-1 text-sm text-[#9A8585] dark:text-[#B99A9A]">
                Securely sign out of your account.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EBCFCF] bg-[#FFF5F5] px-5 py-3 text-sm font-bold text-[#B64D4D] transition hover:border-red-300 hover:bg-[#FDE8E8] dark:border-[#754343] dark:bg-[#3A2020] dark:text-[#F2AAAA] dark:hover:bg-[#502828]"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </section>
    </main>
  );
}

export default Settings;
