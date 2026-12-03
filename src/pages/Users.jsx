import { useState, useEffect, useMemo } from "react";
import {
  getAllUsers,
  addUser,
  deleteUser,
  updateUser,
} from "../api/users.api";
import { useTheme } from "../context/ThemeContext";
import {
  Users as UsersIcon,
  ShieldCheck,
  ShoppingBag,
  BadgeCheck,
  UserRound,
  Plus,
  X,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Check,
  UserPlus,
} from "lucide-react";

function Users() {
  const { darkMode } = useTheme();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState("");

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

  // Theme colors
  const colors = {
    page: "bg-[var(--page-bg)] text-[var(--page-text)]",
    card: "bg-[var(--card-bg)] border-[var(--card-border)]",
    primaryText: "text-[var(--text-primary)]",
    secondaryText: "text-[var(--text-secondary)]",
    panel: "bg-[var(--panel-bg)] border-[var(--panel-border)]",
    input:
      "border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]",
  };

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
      icon: <UsersIcon size={25} strokeWidth={1.8} />,
      accent: "#187A63",
    },
    {
      title: "Admins",
      value: users.filter(
        (u) => u.role?.toLowerCase() === "admin"
      ).length,
      icon: <ShieldCheck size={25} strokeWidth={1.8} />,
      accent: "#B88635",
    },
    {
      title: "Customers",
      value: users.filter(
        (u) => u.role?.toLowerCase() === "customer"
      ).length,
      icon: <ShoppingBag size={25} strokeWidth={1.8} />,
      accent: "#209579",
    },
    {
      title: "Verified",
      value: users.filter((u) => u.isVerified).length,
      icon: <BadgeCheck size={25} strokeWidth={1.8} />,
      accent: "#25845F",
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
      <div className={`min-h-screen p-4 md:p-7 ${colors.page}`}>
        <div className={`rounded-3xl border p-8 shadow-sm ${colors.card}`}>
          <p className={`font-semibold ${colors.primaryText}`}>
            Loading users...
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className={`min-h-screen p-4 md:p-7 ${colors.page}`}>
        <div className={`rounded-3xl border p-8 shadow-sm ${colors.card}`}>
          <p className="mb-4 text-[var(--warning)]">{error}</p>
          <button
            onClick={fetchUsers}
            className="rounded-xl bg-[var(--primary-btn)] px-5 py-2.5 font-semibold text-white transition hover:brightness-110"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-4 md:p-7 ${colors.page}`}>
      <div className="mx-auto max-w-[1660px]">
        <div className="relative mx-auto overflow-hidden rounded-[30px] border border-[var(--card-border)] bg-[var(--page-bg)] p-4 shadow-[0_8px_30px_rgba(18,60,53,0.06)] md:p-8">

          {/* Page Header */}
          <section
            className={`relative mb-7 flex flex-col gap-6 overflow-hidden rounded-[28px] border p-6 shadow-sm md:flex-row md:items-center md:justify-between md:px-9 md:py-8 ${colors.card}`}
          >
            <div className="relative z-10 flex items-center gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] text-[var(--brand-color)]">
                <UsersIcon size={32} strokeWidth={1.8} />
              </div>

              <div>
                <p className="text-xs font-extrabold tracking-[3px] text-[var(--brand-color)]">
                  NEXORA · USER DASHBOARD
                </p>
                <h1 className={`mt-2 text-3xl font-extrabold tracking-tight md:text-4xl ${colors.primaryText}`}>
                  Users
                </h1>
                <p className={`mt-1 text-sm md:text-base ${colors.secondaryText}`}>
                  Manage users, roles, and account status.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setShowAddForm((prev) => !prev);
                setFormError("");
              }}
              className="relative z-10 inline-flex items-center justify-center gap-3 self-start rounded-2xl bg-[var(--primary-btn)] px-7 py-4 font-bold text-white shadow-md transition hover:-translate-y-1 hover:brightness-110 md:self-center"
            >
              {showAddForm ? (
                <X size={21} />
              ) : (
                <Plus size={21} />
              )}
              {showAddForm ? "Close Form" : "Add User"}
            </button>
          </section>

          {/* Statistics Cards */}
          <section className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat, index) => {
              const ratio =
                users.length > 0
                  ? Math.round((stat.value / users.length) * 100)
                  : 0;

              return (
                <div
                  key={stat.title}
                  className={`relative overflow-hidden rounded-[22px] border p-6 shadow-[0_8px_20px_rgba(18,60,53,0.06)] transition hover:-translate-y-1 hover:shadow-md ${colors.card}`}
                >
                  <div
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ backgroundColor: stat.accent }}
                  />

                  <div className="flex items-center justify-between">
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm"
                      style={{
                        backgroundColor: darkMode
                          ? `${stat.accent}25`
                          : `${stat.accent}18`,
                        color: stat.accent,
                      }}
                    >
                      {stat.icon}
                    </div>

                    <span className="rounded-full bg-[var(--panel-bg)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)]">
                      {index === 0 ? "ALL" : `${ratio}%`}
                    </span>
                  </div>

                  <h2 className={`mt-7 text-4xl font-extrabold tracking-tight ${colors.primaryText}`}>
                    {stat.value}
                  </h2>

                  <p className={`mt-1 text-sm font-semibold ${colors.secondaryText}`}>
                    {stat.title}
                  </p>

                  <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[var(--progress-bg)]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${index === 0 ? 100 : ratio}%`,
                        backgroundColor: stat.accent,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </section>

          {/* Add User Form */}
          {showAddForm && (
            <section className={`mb-7 overflow-hidden rounded-[24px] border shadow-md ${colors.card}`}>
              <div className="grid grid-cols-1 lg:grid-cols-3">
                <div className="relative overflow-hidden bg-[#123C35] p-8 text-white lg:col-span-1">
                  <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10" />

                  <div className="relative">
                    <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D6A85C] text-[#123C35]">
                      <UserPlus size={27} strokeWidth={2} />
                    </div>

                    <p className="text-xs font-extrabold tracking-[3px] text-[#D6A85C]">
                      USER MANAGEMENT
                    </p>

                    <h2 className="mt-3 text-3xl font-extrabold">
                      Create a New User
                    </h2>

                    <p className="mt-3 text-sm leading-7 text-[#E9F5EF]">
                      Add a new member to your platform by entering their account details.
                    </p>
                  </div>
                </div>

                <div className="p-6 lg:col-span-2 md:p-8">
                  <div className="mb-6 flex items-start justify-between">
                    <div>
                      <h3 className={`text-2xl font-extrabold ${colors.primaryText}`}>
                        Account Information
                      </h3>
                      <p className={`mt-1 text-sm ${colors.secondaryText}`}>
                        Complete the fields below.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false);
                        setFormError("");
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--panel-bg)] text-[var(--text-primary)] transition hover:bg-[var(--accent)] hover:text-[#123C35]"
                      aria-label="Close form"
                    >
                      <X size={19} />
                    </button>
                  </div>

                  <form onSubmit={handleAddUser}>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {[
                        {
                          label: "Username",
                          name: "username",
                          type: "text",
                          placeholder: "Enter username",
                          required: true,
                        },
                        {
                          label: "Email Address",
                          name: "email",
                          type: "email",
                          placeholder: "Enter email address",
                          required: true,
                        },
                        {
                          label: "Password",
                          name: "password",
                          type: "password",
                          placeholder: "Minimum 6 characters",
                          required: true,
                        },
                        {
                          label: "Phone Number",
                          name: "phone",
                          type: "tel",
                          placeholder: "Enter phone number",
                          required: false,
                        },
                      ].map((field) => (
                        <div key={field.name}>
                          <label className={`mb-2 block text-sm font-bold ${colors.primaryText}`}>
                            {field.label}
                            {field.required && (
                              <span className="ml-1 text-[var(--accent)]">
                                *
                              </span>
                            )}
                          </label>

                          <input
                            type={field.type}
                            name={field.name}
                            value={formData[field.name]}
                            onChange={handleInputChange}
                            placeholder={field.placeholder}
                            required={field.required}
                            minLength={
                              field.name === "password" ? 6 : undefined
                            }
                            className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/20 ${colors.input}`}
                          />
                        </div>
                      ))}
                    </div>

                    {formError && (
                      <p className="mt-5 rounded-xl border border-[var(--card-border)] bg-[var(--panel-bg)] p-3 text-sm text-[var(--warning)]">
                        {formError}
                      </p>
                    )}

                    <div className="mt-7 flex flex-col-reverse justify-between gap-3 border-t border-[var(--card-border)] pt-5 sm:flex-row">
                      <button
                        type="button"
                        onClick={handleClearForm}
                        className="rounded-xl border border-[var(--card-border)] px-6 py-3 text-sm font-bold text-[var(--text-primary)] transition hover:bg-[var(--panel-bg)]"
                      >
                        Clear Fields
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-xl bg-[var(--primary-btn)] px-7 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {submitting ? "Creating..." : "+ Create User"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </section>
          )}

          {/* Search Toolbar */}
          <section className={`mb-7 flex flex-col gap-3 rounded-[22px] border p-5 shadow-sm md:flex-row md:items-center ${colors.card}`}>
            <div className="relative min-w-0 flex-1">
              <Search
                size={20}
                className="absolute left-5 top-1/2 -translate-y-1/2 text-[var(--brand-color)]"
              />

              <input
                type="text"
                placeholder="Search users, emails, roles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`w-full rounded-xl border py-4 pl-12 pr-5 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 ${colors.input}`}
              />
            </div>

            <div className="flex gap-3">
              <div className="flex items-center rounded-xl border border-[var(--card-border)] bg-[var(--panel-bg)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)]">
                {filteredUsers.length} users
              </div>

              <button
                onClick={fetchUsers}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary-btn)] px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          </section>

          {/* Users Table */}
          <section className={`overflow-hidden rounded-[24px] border shadow-sm ${colors.card}`}>
            <div className="flex flex-col gap-2 border-b border-[var(--card-border)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-extrabold tracking-[2px] text-[var(--accent)]">
                  ACCOUNT DIRECTORY
                </p>
                <h2 className={`mt-1 text-2xl font-extrabold ${colors.primaryText}`}>
                  All Users
                </h2>
              </div>

              <p className={`text-sm font-medium ${colors.secondaryText}`}>
                Showing {filteredUsers.length} of {users.length} users
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-[var(--panel-bg)] text-sm text-[var(--text-primary)]">
                  <tr>
                    <th className="px-6 py-4 font-bold">User</th>
                    <th className="px-6 py-4 font-bold">Role</th>
                    <th className="px-6 py-4 font-bold">Verified</th>
                    <th className="px-6 py-4 font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr
                        key={user._id}
                        className="border-t border-[var(--card-border)] transition hover:bg-[var(--panel-bg)]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.username}
                                className="h-11 w-11 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--panel-bg)] text-[var(--brand-color)]">
                                <UserRound size={22} />
                              </div>
                            )}

                            <div>
                              <p className={`font-bold ${colors.primaryText}`}>
                                {user.username}
                              </p>
                              <p className={`text-sm ${colors.secondaryText}`}>
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                              user.role?.toLowerCase() === "admin"
                                ? "bg-[var(--accent)] text-[#123C35]"
                                : "bg-[var(--panel-bg)] text-[var(--text-primary)]"
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          {user.isVerified ? (
                            <span className="inline-flex items-center gap-1.5 font-bold text-[var(--success)]">
                              <Check size={16} />
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 font-bold text-[var(--warning)]">
                              <X size={16} />
                              Not verified
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              title="Edit user"
                              disabled={actionLoading === user._id}
                              onClick={() => handleEdit(user)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--panel-bg)] text-[var(--brand-color)] transition hover:bg-[var(--brand-color)] hover:text-white disabled:opacity-50"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              title="Verify user"
                              onClick={() => handleVerify(user)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-btn)] text-white transition hover:brightness-110"
                            >
                              <Check size={17} />
                            </button>

                            <button
                              title="Delete user"
                              disabled={actionLoading === user._id}
                              onClick={() => handleDelete(user._id)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--panel-bg)] text-[var(--danger)] transition hover:bg-[var(--danger)] hover:text-white disabled:opacity-50"
                            >
                              {actionLoading === user._id ? (
                                "..."
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        className={`px-6 py-12 text-center font-medium ${colors.secondaryText}`}
                      >
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Users;
