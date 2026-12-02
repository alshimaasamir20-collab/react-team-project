
import { useState, useEffect, useMemo } from "react";
import {
  getAllUsers,
  addUser,
  deleteUser,
  updateUser,
} from "../api/users.api";
import { useTheme } from "../context/ThemeContext";

function Users() {
  const { darkMode } = useTheme();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // Add User Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const initialForm = {
    username: "",
    email: "",
    password: "",
    phone: "",
  };

  const [formData, setFormData] = useState(initialForm);

  // Fetch Users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllUsers();
      setUsers(response.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load users. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle Form Inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Clear Form
  const handleClearForm = () => {
    setFormData(initialForm);
    setFormError("");
  };

  // Add User
  const handleAddUser = async (e) => {
    e.preventDefault();
    setFormError("");

    try {
      setSubmitting(true);

      const userData = {
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
        ...(formData.phone.trim() && {
          phone: formData.phone.trim(),
        }),
      };

      await addUser(userData);

      setFormData(initialForm);
      setShowAddForm(false);

      await fetchUsers();

    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Failed to add user. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Statistics
  const stats = [
    {
      title: "Total Users",
      value: users.length,
      icon: "👥",
    },
    {
      title: "Admins",
      value: users.filter(
        (u) => u.role?.toLowerCase() === "admin"
      ).length,
      icon: "🛡️",
    },
    {
      title: "Customers",
      value: users.filter(
        (u) => u.role?.toLowerCase() === "customer"
      ).length,
      icon: "🛍️",
    },
    {
      title: "Verified",
      value: users.filter((u) => u.isVerified).length,
      icon: "✓",
    },
  ];

  // Search
  const filteredUsers = useMemo(() => {
    const value = search.toLowerCase().trim();

    return users.filter(
      (user) =>
        user.username?.toLowerCase().includes(value) ||
        user.email?.toLowerCase().includes(value) ||
        user.role?.toLowerCase().includes(value)
    );
  }, [users, search]);

  // Delete User
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(id);

      await deleteUser(id);

      setUsers((prev) =>
        prev.filter((user) => user._id !== id)
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to delete user."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Edit User
  const handleEdit = async (user) => {
    const newUsername = window.prompt(
      "Enter new username:",
      user.username
    );

    if (
      !newUsername ||
      newUsername.trim() === user.username
    ) {
      return;
    }

    try {
      setActionLoading(user._id);

      await updateUser(user._id, {
        username: newUsername.trim(),
      });

      setUsers((prev) =>
        prev.map((item) =>
          item._id === user._id
            ? { ...item, username: newUsername.trim() }
            : item
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to update user."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Verify User
  const handleVerify = () => {
    alert("Verification endpoint is not confirmed yet.");
  };

  // Loading
  if (loading) {
    return (
      <div className={`min-h-screen p-8 ${darkMode ? "bg-[#020914] text-[#E9F5EF]" : "bg-[#F8FAFC] text-[#123C35]"}`}>
        <div className={`rounded-3xl border p-8 shadow-sm ${darkMode ? "border-[#173D37] bg-[#061B1B]" : "border-[#DCEFE6] bg-[#EDF7F2]"}`}>
          <p className={`font-semibold ${darkMode ? "text-[#E9F5EF]" : "text-[#123C35]"}`}>Loading users...</p>
        </div>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className={`min-h-screen p-8 ${darkMode ? "bg-[#020914] text-[#E9F5EF]" : "bg-[#F8FAFC] text-[#123C35]"}`}>
        <div className={`rounded-3xl border p-8 shadow-sm ${darkMode ? "border-[#173D37] bg-[#061B1B]" : "border-[#DCEFE6] bg-[#EDF7F2]"}`}>
          <p className={`mb-4 ${darkMode ? "text-[#D6A85C]" : "text-[#123C35]"}`}>{error}</p>
          <button onClick={fetchUsers} className="rounded-xl bg-[#187A63] px-5 py-2.5 font-semibold text-white transition hover:brightness-110">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-4 md:p-7 ${darkMode ? "bg-[#020914]" : "bg-[#F8FAFC]"}`}>
      {/* Outer wrapper blends into the page background */}
      <div className={`mx-auto max-w-[1660px] p-0 ${darkMode ? "bg-[#020914]" : "bg-[#F8FAFC]"}`}>
        {/* Main dashboard canvas */}
        <div className={`relative mx-auto overflow-hidden rounded-[30px] border p-5 shadow-[0_8px_30px_rgba(18,60,53,0.08)] md:p-8 ${darkMode ? "border-[#173D37] bg-[#061B1B]" : "border-[#DCEFE6] bg-[#EDF7F2]"}`}>
          <div className="relative z-10">
        {/* Page Header - matching Products page */}
        <section className="relative mb-7 flex flex-col gap-6 overflow-hidden rounded-[28px] border border-[#24564C] bg-gradient-to-r from-[#174F43] via-[#123C35] to-[#123C35] p-7 text-white shadow-[0_12px_24px_rgba(0,0,0,0.18)] md:flex-row md:items-center md:justify-between md:px-9 md:py-8">
          <div className="relative z-10 flex items-center gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#D6A85C]/30 bg-[#187A63]/40 text-3xl text-[#D6A85C]">
              ♙
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-[3px] text-[#D6A85C]">NEXORA · USER DASHBOARD</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">Users</h1>
              <p className="mt-1 text-sm text-[#E9F5EF] md:text-base">Manage users, roles, and account status.</p>
            </div>
          </div>
          <button
            onClick={() => { setShowAddForm((prev) => !prev); setFormError(""); }}
            className="relative z-10 inline-flex items-center justify-center gap-3 self-start rounded-2xl border border-[#D6A85C]/25 bg-[#187A63] px-7 py-4 font-bold text-white shadow-[0_8px_18px_rgba(0,0,0,0.18)] transition hover:-translate-y-1 hover:brightness-110 md:self-center"
          >
            <span className="text-2xl leading-none">{showAddForm ? "−" : "+"}</span>
            {showAddForm ? "Close Form" : "Add User"}
          </button>
        </section>

        {/* Statistics Cards */}
        <section className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
            const accents = ["#187A63", "#D6A85C", "#E9F5EF", "#D6A85C"];
            const ratios = [100, users.length ? Math.round((stat.value / users.length) * 100) : 0, users.length ? Math.round((stat.value / users.length) * 100) : 0, users.length ? Math.round((stat.value / users.length) * 100) : 0];
            return (
              <div key={stat.title} className="relative overflow-hidden rounded-[22px] border border-[#244B43] bg-gradient-to-br from-[#123C35] to-[#0D302B] p-6 text-white shadow-[0_10px_18px_rgba(18,60,53,0.18)]">
                <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: accents[index] }} />
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl text-[#123C35] shadow-sm" style={{ backgroundColor: accents[index] }}>{stat.icon}</div>
                  <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-[#E9F5EF]">{index === 0 ? "ALL" : `${ratios[index]}%`}</span>
                </div>
                <h2 className="mt-7 text-4xl font-extrabold tracking-tight text-white">{stat.value}</h2>
                <p className="mt-1 text-sm font-semibold text-[#E9F5EF]">{stat.title}</p>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${ratios[index]}%`, backgroundColor: accents[index] }} />
                </div>
              </div>
            );
          })}
        </section>

        {/* Add User Form */}
        {showAddForm && (
          <section className={`mb-7 overflow-hidden rounded-[24px] border shadow-lg ${darkMode ? "border-[#24564C] bg-[#0D2D29]" : "border-[#DCEFE6] bg-[#FFFDF7]"}`}>
            <div className="grid grid-cols-1 lg:grid-cols-3">
              <div className="relative overflow-hidden bg-gradient-to-br from-[#123C35] to-[#123C35] p-8 text-white lg:col-span-1">
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10" />
                <div className="relative">
                  <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D6A85C] text-3xl font-bold text-[#123C35]">+</div>
                  <p className="text-xs font-extrabold tracking-[3px] text-[#D6A85C]">USER MANAGEMENT</p>
                  <h2 className="mt-3 text-3xl font-extrabold">Create a New User</h2>
                  <p className="mt-3 text-sm leading-7 text-[#E9F5EF]">Add a new member to your platform by entering their account details.</p>
                </div>
              </div>
              <div className={`p-6 md:p-8 lg:col-span-2 ${darkMode ? "text-[#E9F5EF]" : "text-[#123C35]"}`}>
                <div className="mb-6 flex items-start justify-between">
                  <div>
                    <h3 className={`text-2xl font-extrabold ${darkMode ? "text-white" : "text-[#123C35]"}`}>Account Information</h3>
                    <p className={`mt-1 text-sm ${darkMode ? "text-[#B8D5CC]" : "text-[#187A63]"}`}>Complete the fields below.</p>
                  </div>
                  <button type="button" onClick={() => { setShowAddForm(false); setFormError(""); }} className={`flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:bg-[#D6A85C] hover:text-[#123C35] ${darkMode ? "bg-[#174F43] text-white" : "bg-[#E9F5EF] text-[#123C35]"}`} aria-label="Close form">×</button>
                </div>
                <form onSubmit={handleAddUser}>
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {[
                      { label: "Username", name: "username", type: "text", placeholder: "Enter username", required: true },
                      { label: "Email Address", name: "email", type: "email", placeholder: "Enter email address", required: true },
                      { label: "Password", name: "password", type: "password", placeholder: "Minimum 6 characters", required: true },
                      { label: "Phone Number", name: "phone", type: "tel", placeholder: "Enter phone number", required: false },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className={`mb-2 block text-sm font-bold ${darkMode ? "text-[#E9F5EF]" : "text-[#123C35]"}`}>{field.label}{field.required && <span className="ml-1 text-[#D6A85C]">*</span>}</label>
                        <input type={field.type} name={field.name} value={formData[field.name]} onChange={handleInputChange} placeholder={field.placeholder} required={field.required} minLength={field.name === "password" ? 6 : undefined} className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#D6A85C] focus:ring-4 focus:ring-[#D6A85C]/20 ${darkMode ? "border-[#187A63] bg-[#123C35] text-[#E9F5EF] placeholder:text-[#E9F5EF] focus:bg-[#123C35]" : "border-[#E9F5EF] bg-[#FFFDF7] text-[#123C35] placeholder:text-[#187A63] focus:bg-white"}`} />
                      </div>
                    ))}
                  </div>
                  {formError && <p className={`mt-5 rounded-xl p-3 text-sm ${darkMode ? "bg-[#D6A85C]/15 text-[#E7C77F]" : "bg-[#D6A85C]/20 text-[#123C35]"}`}>{formError}</p>}
                  <div className={`mt-7 flex flex-col-reverse justify-between gap-3 border-t pt-5 sm:flex-row ${darkMode ? "border-[#24564C]" : "border-[#E9F5EF]"}`}>
                    <button type="button" onClick={handleClearForm} className={`rounded-xl border px-6 py-3 text-sm font-bold transition ${darkMode ? "border-[#24564C] text-[#E9F5EF] hover:bg-[#174F43]" : "border-[#DCEFE6] text-[#123C35] hover:bg-[#E9F5EF]"}`}>Clear Fields</button>
                    <button type="submit" disabled={submitting} className="rounded-xl bg-[#187A63] px-7 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? "Creating..." : "+ Create User"}</button>
                  </div>
                </form>
              </div>
            </div>
          </section>
        )}

        {/* Search Toolbar */}
        <section className="mb-7 flex flex-col gap-3 rounded-[22px] border border-[#244B43] bg-gradient-to-r from-[#123C35] to-[#0D302B] p-5 shadow-[0_10px_18px_rgba(18,60,53,0.16)] md:flex-row md:items-center">
          <div className="relative min-w-0 flex-1">
            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl text-[#D6A85C]">⌕</span>
            <input type="text" placeholder="Search users, emails, roles..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-xl border border-[#187A63] bg-[#123C35] py-4 pl-12 pr-5 text-sm text-white outline-none placeholder:text-[#E9F5EF] focus:border-[#D6A85C] focus:ring-2 focus:ring-[#D6A85C]/20" />
          </div>
          <div className="flex gap-3">
            <div className="flex items-center rounded-xl border border-[#187A63] px-4 py-3 text-sm font-semibold text-[#E9F5EF]">{filteredUsers.length} users</div>
            <button onClick={fetchUsers} className="rounded-xl bg-[#187A63] px-5 py-3 text-sm font-bold text-white transition hover:brightness-110">↻ Refresh</button>
          </div>
        </section>

        {/* Users Table */}
        <section className={`overflow-hidden rounded-[24px] border shadow-[0_8px_18px_rgba(18,60,53,0.08)] ${darkMode ? "border-[#24564C] bg-[#0D2D29]" : "border-[#DCEFE6] bg-[#FFFDF7]"}`}>
          <div className={`flex flex-col gap-2 border-b px-6 py-5 sm:flex-row sm:items-center sm:justify-between ${darkMode ? "border-[#24564C]" : "border-[#E9F5EF]"}`}>
            <div>
              <p className="text-xs font-extrabold tracking-[2px] text-[#D6A85C]">ACCOUNT DIRECTORY</p>
              <h2 className={`mt-1 text-2xl font-extrabold ${darkMode ? "text-white" : "text-[#123C35]"}`}>All Users</h2>
            </div>
            <p className={`text-sm font-medium ${darkMode ? "text-[#B8D5CC]" : "text-[#187A63]"}`}>Showing {filteredUsers.length} of {users.length} users</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-[#123C35] text-sm text-[#FFFDF7]">
                <tr>
                  <th className="px-6 py-4 font-bold">User</th>
                  <th className="px-6 py-4 font-bold">Role</th>
                  <th className="px-6 py-4 font-bold">Verified</th>
                  <th className="px-6 py-4 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                  <tr key={user._id} className={`border-t transition ${darkMode ? "border-[#24564C] hover:bg-[#17433B]" : "border-[#E9F5EF] hover:bg-[#F0F8F3]"}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {user.avatar ? <img src={user.avatar} alt={user.username} className="h-11 w-11 rounded-full object-cover" /> : <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D6A85C] text-lg font-extrabold text-[#123C35]">{user.username?.charAt(0).toUpperCase() || "U"}</div>}
                        <div>
                          <p className={`font-bold ${darkMode ? "text-white" : "text-[#123C35]"}`}>{user.username}</p>
                          <p className={`text-sm ${darkMode ? "text-[#B8D5CC]" : "text-[#187A63]"}`}>{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-4 py-1.5 text-xs font-bold ${user.role?.toLowerCase() === "admin" ? "bg-[#D6A85C] text-[#123C35]" : "bg-[#E9F5EF] text-[#123C35]"}`}>{user.role}</span>
                    </td>
                    <td className="px-6 py-4">
                      {user.isVerified ? <span className={`font-bold ${darkMode ? "text-[#8DD9BE]" : "text-[#187A63]"}`}>✓ Verified</span> : <span className="font-bold text-[#D6A85C]">✕ Not verified</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button title="Edit user" disabled={actionLoading === user._id} onClick={() => handleEdit(user)} className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D6A85C] font-bold text-[#123C35] transition hover:bg-[#D6A85C] disabled:opacity-50">✎</button>
                        <button title="Verify user" onClick={() => handleVerify(user)} className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#187A63] font-bold text-white transition hover:brightness-110">✓</button>
                        <button title="Delete user" disabled={actionLoading === user._id} onClick={() => handleDelete(user._id)} className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D6A85C] font-bold text-[#123C35] transition hover:bg-[#D6A85C] disabled:opacity-50">{actionLoading === user._id ? "..." : "×"}</button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className={`px-6 py-12 text-center font-medium ${darkMode ? "text-[#B8D5CC]" : "text-[#187A63]"}`}>No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Users;
