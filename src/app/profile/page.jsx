"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Settings2,
  MapPin,
  Pencil,
  Save,
  X,
  Sun,
  Moon,
  CreditCard,
  Globe,
  ArrowRight,
  Check,
  Sparkles,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

const defaultPreferences = {
  theme: "light",
  currency: "PKR",
  language: "en",
};

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    preferences: defaultPreferences,
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updatePreference = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [field]: value,
      },
    }));
  };

  const resetForm = () => {
    setFormData({
      name: user?.name || "",
      preferences: {
        ...defaultPreferences,
        ...(user?.preferences || {}),
      },
    });
  };

  // Fetch profile
  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }

    if (status !== "authenticated") return;

    let active = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/user/profile", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load your profile.");
        }

        if (!active) return;

        setUser(data.user);

        setFormData({
          name: data.user.name || "",
          preferences: {
            ...defaultPreferences,
            ...(data.user.preferences || {}),
          },
        });
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load profile.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [status, router]);

  // Update profile
  const handleUpdate = async (e) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          preferences: formData.preferences,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update profile.");
      }

      setUser(data.user);

      setFormData({
        name: data.user.name || trimmedName,
        preferences: {
          ...defaultPreferences,
          ...(data.user.preferences || formData.preferences),
        },
      });

      setEditing(false);
      setSuccess("Your profile has been updated successfully.");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    setEditing(false);
    setError("");
    setSuccess("");
  };

  // Loading
  if (loading || status === "loading" || status === "unauthenticated") {
    return (
      <div className="min-h-screen bg-[#f7f7fa] flex items-center justify-center px-5">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
            <LoaderCircle className="h-6 w-6 animate-spin text-[#4F39F6]" />
          </div>
          <p className="text-sm font-medium text-gray-500">
            Loading your account...
          </p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error && !user) {
    return (
      <div className="min-h-screen bg-[#f7f7fa] flex items-center justify-center px-5">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <AlertCircle size={26} />
          </div>

          <h2 className="text-xl font-semibold text-gray-900">
            Unable to load profile
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {error}
          </p>

          <button
            onClick={() => router.push("/")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#4F39F6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4028e8]"
          >
            Return home
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const isAdmin = user.role === "admin";
  const addresses = Array.isArray(user.address) ? user.address : [];
  const initials = (user.name || "U").charAt(0).toUpperCase();

  return (
    <main className="min-h-screen bg-[#f7f7fa] px-4 pb-16 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#4F39F6]">
            <span className="h-[2px] w-6 bg-[#4F39F6]" />
            NOVA ACCOUNT
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-gray-950 sm:text-4xl">
                My account<span className="text-[#4F39F6]">.</span>
              </h1>
              <p className="mt-2 text-sm text-gray-500 sm:text-base">
                Manage your personal information and account preferences.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-600">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Account active
            </span>
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
            <Check size={18} />
            <p>{success}</p>
            <button
              onClick={() => setSuccess("")}
              className="ml-auto text-green-700 hover:text-green-900"
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Profile header */}
        <section className="relative mb-6 overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-[#4F39F6]/[0.06] blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* Avatar */}
            <div className="relative shrink-0">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name || "Profile"}
                  className="h-24 w-24 rounded-3xl border-4 border-white object-cover shadow-md"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[#4F39F6] text-3xl font-bold text-white shadow-lg shadow-indigo-600/20">
                  {initials}
                </div>
              )}

              <span className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full border-[3px] border-white bg-green-500" />
            </div>

            {/* User identity */}
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-xs font-medium uppercase tracking-widest text-gray-400">
                Welcome back
              </p>

              <h2 className="truncate text-2xl font-semibold tracking-tight text-gray-950">
                {user.name || "NOVA Customer"}
              </h2>

              <p className="mt-2 flex items-center gap-2 break-all text-sm text-gray-500">
                <Mail size={15} className="shrink-0" />
                {user.email}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold capitalize ${
                    isAdmin
                      ? "bg-amber-50 text-amber-700"
                      : "bg-indigo-50 text-[#4F39F6]"
                  }`}
                >
                  <ShieldCheck size={13} />
                  {user.role || "customer"}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-[11px] font-medium text-gray-600">
                  <UserRound size={13} />
                  Member
                </span>
              </div>
            </div>

            {/* Edit */}
            {!editing && (
              <button
                onClick={() => {
                  resetForm();
                  setEditing(true);
                  setError("");
                  setSuccess("");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-[#4F39F6] hover:text-[#4F39F6]"
              >
                <Pencil size={15} />
                Edit profile
              </button>
            )}
          </div>
        </section>

        {/* Main grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">

          {/* Personal information */}
          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-[#4F39F6]">
                <UserRound size={21} />
              </div>

              <div>
                <h3 className="text-base font-semibold text-gray-950">
                  Personal information
                </h3>
                <p className="mt-0.5 text-xs text-gray-400">
                  Your basic account details
                </p>
              </div>
            </div>

            {editing ? (
              <form onSubmit={handleUpdate} className="space-y-6">
                {/* Name */}
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-2 block text-xs font-semibold text-gray-700"
                  >
                    Full name
                  </label>

                  <input
                    id="profile-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Enter your full name"
                    maxLength={80}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#4F39F6] focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                {/* Theme */}
                <div>
                  <label className="mb-2 block text-xs font-semibold text-gray-700">
                    Appearance preference
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: "light", label: "Light", icon: Sun },
                      { value: "dark", label: "Dark", icon: Moon },
                    ].map((option) => {
                      const Icon = option.icon;
                      const active =
                        formData.preferences.theme === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() =>
                            updatePreference("theme", option.value)
                          }
                          className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                            active
                              ? "border-[#4F39F6] bg-indigo-50 text-[#4F39F6]"
                              : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                          }`}
                        >
                          <Icon size={17} />
                          {option.label}
                          {active && <Check size={14} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Currency */}
                <div>
                  <label
                    htmlFor="profile-currency"
                    className="mb-2 block text-xs font-semibold text-gray-700"
                  >
                    Preferred currency
                  </label>

                  <select
                    id="profile-currency"
                    value={formData.preferences.currency}
                    onChange={(e) =>
                      updatePreference("currency", e.target.value)
                    }
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#4F39F6] focus:ring-4 focus:ring-indigo-50"
                  >
                    <option value="PKR">PKR — Pakistani Rupee</option>
                    <option value="USD">USD — US Dollar</option>
                    <option value="EUR">EUR — Euro</option>
                    <option value="GBP">GBP — British Pound</option>
                  </select>
                </div>

                {/* Language */}
                <div>
                  <label
                    htmlFor="profile-language"
                    className="mb-2 block text-xs font-semibold text-gray-700"
                  >
                    Preferred language
                  </label>

                  <select
                    id="profile-language"
                    value={formData.preferences.language}
                    onChange={(e) =>
                      updatePreference("language", e.target.value)
                    }
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#4F39F6] focus:ring-4 focus:ring-indigo-50"
                  >
                    <option value="en">English</option>
                    <option value="ur">Urdu</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="ar">Arabic</option>
                  </select>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#4F39F6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4028e8] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    {saving ? "Saving changes..." : "Save changes"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    <X size={16} />
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="divide-y divide-gray-100">
                {[
                  {
                    label: "Full name",
                    value: user.name || "Not provided",
                    icon: UserRound,
                  },
                  {
                    label: "Email address",
                    value: user.email || "Not provided",
                    icon: Mail,
                  },
                  {
                    label: "Account role",
                    value: user.role || "customer",
                    icon: ShieldCheck,
                    capitalize: true,
                  },
                  {
                    label: "Appearance",
                    value: user.preferences?.theme || "light",
                    icon: Sun,
                    capitalize: true,
                  },
                  {
                    label: "Currency",
                    value: user.preferences?.currency || "PKR",
                    icon: CreditCard,
                  },
                  {
                    label: "Language",
                    value: user.preferences?.language || "en",
                    icon: Globe,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon
                          size={17}
                          className="shrink-0 text-gray-400"
                        />
                        <span className="text-sm text-gray-500">
                          {item.label}
                        </span>
                      </div>

                      <span
                        className={`max-w-[55%] break-words text-right text-sm font-medium text-gray-900 ${
                          item.capitalize ? "capitalize" : ""
                        }`}
                      >
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Account overview */}
          <div className="space-y-6">

            {/* Preferences summary */}
            <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-[#4F39F6]">
                  <Settings2 size={21} />
                </div>

                <div>
                  <h3 className="text-base font-semibold text-gray-950">
                    Account preferences
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-400">
                    Your selected settings
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-gray-600 shadow-sm">
                    {user.preferences?.theme === "dark" ? (
                      <Moon size={18} />
                    ) : (
                      <Sun size={18} />
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Appearance</p>
                    <p className="mt-0.5 text-sm font-semibold capitalize text-gray-900">
                      {user.preferences?.theme || "light"} mode
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-gray-600 shadow-sm">
                    <CreditCard size={18} />
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Currency</p>
                    <p className="mt-0.5 text-sm font-semibold text-gray-900">
                      {user.preferences?.currency || "PKR"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-gray-600 shadow-sm">
                    <Globe size={18} />
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Language</p>
                    <p className="mt-0.5 text-sm font-semibold text-gray-900">
                      {(user.preferences?.language || "en").toUpperCase()}
                    </p>
                  </div>
                </div>
              </div>

              {!editing && (
                <button
                  onClick={() => {
                    resetForm();
                    setEditing(true);
                    setError("");
                  }}
                  className="mt-5 flex w-full items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-[#4F39F6] hover:text-[#4F39F6]"
                >
                  Manage preferences
                  <ArrowRight size={16} />
                </button>
              )}
            </section>

            {/* Account note */}
            <section className="relative overflow-hidden rounded-3xl bg-[#17152c] p-6 text-white sm:p-7">
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#4F39F6]/40 blur-3xl" />

              <div className="relative">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-indigo-200">
                  <Sparkles size={21} />
                </div>

                <h3 className="text-lg font-semibold">
                  Your NOVA account
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-300">
                  Keep your personal details and preferences up to date for a smoother shopping experience.
                </p>

                <div className="mt-6 flex items-center gap-2 text-xs font-medium text-indigo-200">
                  <ShieldCheck size={15} />
                  Your account information
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Saved addresses */}
        <section className="mt-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-[#4F39F6]">
                <MapPin size={21} />
              </div>

              <div>
                <h3 className="text-base font-semibold text-gray-950">
                  Saved addresses
                </h3>
                <p className="mt-0.5 text-xs text-gray-400">
                  Addresses associated with your account
                </p>
              </div>
            </div>

            <span className="w-fit rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
              {addresses.length} {addresses.length === 1 ? "address" : "addresses"}
            </span>
          </div>

          {addresses.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.map((address, index) => (
                <div
                  key={address._id || index}
                  className="rounded-2xl border border-gray-200 p-5 transition hover:border-indigo-200 hover:shadow-sm"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-50 text-gray-500">
                      <MapPin size={17} />
                    </div>

                    {address.isDefault && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700">
                        <Check size={12} />
                        Default address
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-gray-900">
                      {address.street || "Street not provided"}
                    </p>

                    <p className="text-sm text-gray-500">
                      {[address.city, address.state].filter(Boolean).join(", ")}
                    </p>

                    <p className="text-sm text-gray-500">
                      {[address.zipCode, address.country]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/70 px-5 py-12 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-gray-400 shadow-sm">
                <MapPin size={23} />
              </div>

              <h4 className="text-sm font-semibold text-gray-800">
                No saved addresses yet
              </h4>

              <p className="mt-2 text-xs text-gray-500">
                Your saved delivery addresses will appear here.
              </p>

              <p className="mt-1 text-xs text-gray-400">
                You can add an address during checkout.
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
