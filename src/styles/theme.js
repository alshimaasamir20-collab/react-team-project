/*
 * Shared look for the product pages (Products / View / Edit / Quick Edit / Add).
 *
 * Matches the reference design:
 *   Primary Green #10B981 · Dark Green #065F46 · Accent Teal #14B8A6
 *   Purple #8B5CF6 · Orange #F59E0B · Pink #EC4899 · Blue #3B82F6
 *
 * Every string has a light version and a `dark:` version. Dark mode is the
 * `dark` class on <html> (the moon / sun button in the Navbar).
 */

export const cx = (...classes) => classes.filter(Boolean).join(" ");

/* ---------- Page + surfaces ---------- */

export const pageBg =
  "min-h-screen w-full min-w-0 space-y-6 rounded-3xl border p-4 sm:p-6 lg:p-7 border-slate-200 bg-[#F6F8FB] text-slate-800 dark:border-white/5 dark:bg-[#06161B] dark:text-slate-100";

export const panel =
  "rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#08191F] dark:bg-gradient-to-br dark:from-[#0C2D2F] dark:to-[#08191F] dark:shadow-lg dark:shadow-black/25";

// small panel that sits inside the banner / a panel
export const subPanel =
  "rounded-2xl border border-emerald-200/80 bg-white/70 dark:border-white/10 dark:bg-black/20";

export const infoBox =
  "border border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-50";

export const divider = "border-slate-200 dark:border-white/10";

/* ---------- Banner (the big green header with the swoosh) ---------- */

export const banner =
  "relative isolate overflow-hidden rounded-3xl border p-5 sm:p-7 border-emerald-200 bg-gradient-to-r from-[#D1FAE5] via-[#BDF4DA] to-[#A7F3D0] shadow-sm dark:border-emerald-400/25 dark:from-[#064E3B] dark:via-[#065F46] dark:to-[#0A7A57] dark:shadow-lg dark:shadow-black/30";

export const bannerSwoosh =
  "pointer-events-none absolute -z-10 rounded-[50%] bg-white/40 dark:bg-white/[0.06]";

export const iconBox =
  "grid shrink-0 place-items-center border border-emerald-300 bg-[#A7F3D0] text-[#064E3B] dark:border-emerald-400/30 dark:bg-[#064E3B]/70 dark:text-emerald-300";

/* ---------- Text ---------- */

export const textColor = "text-slate-900 dark:text-white";
export const mutedColor = "text-slate-500 dark:text-[#9DB7B4]";
export const eyebrow =
  "text-[11px] font-extrabold tracking-[0.25em] text-[#065F46] dark:text-amber-300";
export const labelColor = "text-slate-700 dark:text-slate-200";
export const accentText = "text-[#065F46] dark:text-amber-300";
export const errorText = "text-rose-600 dark:text-rose-300";

/* ---------- Buttons ---------- */

export const buttonBase =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 disabled:cursor-not-allowed disabled:opacity-50";

// colours only, so every page can add its own padding / size
export const neutralTone =
  "border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:border-emerald-400/50 dark:hover:bg-emerald-500/10 dark:hover:text-white";

export const primaryTone =
  "border-[#065F46] bg-[#065F46] text-white shadow-sm hover:-translate-y-0.5 hover:bg-[#047857] hover:shadow-md dark:border-emerald-400/60 dark:bg-gradient-to-r dark:from-[#059669] dark:to-[#10B981] dark:shadow-[0_0_18px_rgba(16,185,129,0.35)] dark:hover:from-[#10B981] dark:hover:to-[#34D399]";

export const dangerTone =
  "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20";

export const neutralButton = `${buttonBase} ${neutralTone}`;
export const primaryButton = `${buttonBase} ${primaryTone}`;
export const dangerButton = `${buttonBase} ${dangerTone}`;

// the big "Add Product" / "Create Product" / "Save Changes" size
export const bigButton = "px-5 py-3 text-sm font-bold";

// "+" button next to the tag input
export const iconAddButton =
  "w-[46px] shrink-0 cursor-pointer rounded-xl border text-[22px] text-white transition focus:outline-none focus:ring-2 focus:ring-emerald-400/50 border-[#065F46] bg-[#065F46] hover:bg-[#047857] dark:border-emerald-400/60 dark:bg-gradient-to-r dark:from-[#059669] dark:to-[#10B981] dark:hover:from-[#10B981] dark:hover:to-[#34D399]";

/* ---------- Form controls ---------- */

export const input =
  "w-full min-w-0 rounded-xl border px-3.5 py-3 text-sm outline-none transition focus:ring-2 border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0A2025] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20";

export const optionClass = "bg-white text-slate-900 dark:bg-[#0A2025] dark:text-white";

export const searchWrap =
  "flex min-w-[220px] flex-1 items-center gap-3 rounded-2xl border px-4 transition focus-within:ring-2 border-slate-200 bg-white focus-within:border-emerald-500 focus-within:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0A2025]/80 dark:focus-within:border-emerald-400 dark:focus-within:ring-emerald-400/20";

export const checkLabel =
  "flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition border-slate-200 bg-white text-slate-700 has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:has-[:checked]:border-emerald-400/60 dark:has-[:checked]:bg-emerald-500/15";

export const dropZone =
  "flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition border-slate-300 bg-slate-50 text-slate-800 focus-within:border-emerald-500 hover:border-emerald-500 dark:border-white/20 dark:bg-white/5 dark:text-white dark:focus-within:border-emerald-400 dark:hover:border-emerald-400";

/* ---------- Chips, thumbnails, misc ---------- */

export const chip =
  "border border-slate-200 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-[#CBEADE]";

export const tagPill =
  "border border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-50";

export const thumbCard =
  "overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#0A2025]";

export const thumbCardNew =
  "overflow-hidden rounded-2xl border border-emerald-400/60 bg-emerald-50 dark:border-emerald-400/40 dark:bg-[#0A2025]";

export const imageBg =
  "bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#16403B] dark:to-[#0B2A2C]";

export const roundImageButton =
  "grid cursor-pointer place-items-center rounded-full bg-white/95 text-slate-800 shadow-md transition hover:bg-emerald-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400";

export const spinner =
  "animate-spin rounded-full border-4 border-slate-200 border-t-emerald-500 dark:border-white/10 dark:border-t-emerald-400";

export const errorBadge =
  "grid place-items-center rounded-full text-xl font-bold bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300";

export const featuredBadge =
  "inline-flex items-center gap-1 rounded-full bg-amber-400 text-amber-950 font-bold shadow-md";

export const stockOk = "bg-emerald-100 text-emerald-800";
export const stockOut = "bg-rose-100 text-rose-700";

export const backdrop =
  "fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-md dark:bg-black/70";

/* ---------- Stat cards (green / purple / orange / pink) ---------- */

export const statTones = {
  green: {
    card: "border-emerald-200 bg-gradient-to-br from-[#D1FAE5] to-[#B5F0D3] dark:border-emerald-400/40 dark:from-[#0B4A3A] dark:to-[#08262A] dark:shadow-[0_0_24px_rgba(16,185,129,0.16)]",
    icon: "bg-[#10B981] text-white",
    badge: "bg-emerald-200/70 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    bar: "from-[#10B981] to-[#34D399]",
  },
  purple: {
    card: "border-violet-200 bg-gradient-to-br from-[#EDE9FE] to-[#DDD6FE] dark:border-violet-400/30 dark:from-[#1E1B4B] dark:to-[#111631] dark:shadow-[0_0_24px_rgba(139,92,246,0.14)]",
    icon: "bg-[#8B5CF6] text-white",
    badge: "bg-emerald-200/70 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    bar: "from-[#8B5CF6] to-[#A78BFA]",
  },
  orange: {
    card: "border-amber-200 bg-gradient-to-br from-[#FEF0D5] to-[#FDDFA9] dark:border-amber-400/40 dark:from-[#3B2A10] dark:to-[#1C1A14] dark:shadow-[0_0_24px_rgba(245,158,11,0.14)]",
    icon: "bg-[#F59E0B] text-white",
    badge: "bg-emerald-200/70 text-emerald-800 dark:bg-amber-500/15 dark:text-amber-300",
    bar: "from-[#F59E0B] to-[#FBBF24]",
  },
  pink: {
    card: "border-pink-200 bg-gradient-to-br from-[#FCE7F3] to-[#FBCFE8] dark:border-pink-400/30 dark:from-[#3A1527] dark:to-[#1F1319] dark:shadow-[0_0_24px_rgba(236,72,153,0.14)]",
    icon: "bg-[#EC4899] text-white",
    badge: "bg-pink-200/70 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
    bar: "from-[#EC4899] to-[#F472B6]",
  },
};
