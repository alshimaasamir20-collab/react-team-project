/*
 * Shared look for the product pages (Products / View / Edit / Quick Edit / Add).
 *
 * NEXORA Theme:
 * Deep Emerald #123C35 · Emerald Green #187A63
 * Mint Mist #E9F5EF · Warm Cream #FFFDF7 · Soft Gold #D6A85C
 *
 * Every string has a light version and a dark: version.
 * Dark mode is the `dark` class on <html>.
 */

export const cx = (...classes) => classes.filter(Boolean).join(" ");

/* ---------- Page + surfaces ---------- */

export const pageBg =
  "min-h-screen w-full min-w-0 space-y-6 rounded-3xl border p-4 sm:p-6 lg:p-7 border-[#DFEAE3] bg-[#F3F7F4] text-[#173D34] dark:border-white/5 dark:bg-black dark:text-[#F2F6F2]";

export const panel =
  "rounded-2xl border border-[#E1EBE4] bg-white shadow-sm dark:border-[#285247] dark:bg-[#123C35] dark:bg-gradient-to-br dark:from-[#17483D] dark:to-[#0B2924] dark:shadow-lg dark:shadow-black/30";

// small panel that sits inside the banner / a panel
export const subPanel =
  "rounded-2xl border border-[#D5E8DD] bg-[#F8FBF8] dark:border-white/10 dark:bg-black/20";

export const infoBox =
  "border border-[#C9E3D4] bg-[#E9F5EF] text-[#123C35] dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-[#E9F5EF]";

export const divider = "border-[#DFEAE3] dark:border-white/10";

/* ---------- Banner ---------- */

export const banner =
  "relative isolate overflow-hidden rounded-3xl border p-5 sm:p-7 border-[#C9E3D4] bg-gradient-to-r from-[#E9F5EF] via-[#D7EEE1] to-[#C3E6D3] shadow-sm dark:border-[#D6A85C]/25 dark:from-[#123C35] dark:via-[#0F4A3D] dark:to-[#0B2924] dark:shadow-lg dark:shadow-black/30";

export const bannerSwoosh =
  "pointer-events-none absolute -z-10 rounded-[50%] bg-white/50 dark:bg-white/[0.06]";

export const iconBox =
  "grid shrink-0 place-items-center border border-[#B8D9C6] bg-[#D7EEE1] text-[#123C35] dark:border-[#D6A85C]/30 dark:bg-[#123C35] dark:text-[#D6A85C]";

/* ---------- Text ---------- */

export const textColor = "text-[#173D34] dark:text-[#F2F6F2]";

export const mutedColor = "text-[#71857B] dark:text-[#B8D5CC]";

export const eyebrow =
  "text-[11px] font-extrabold tracking-[0.25em] text-[#187A63] dark:text-[#D6A85C]";

export const labelColor = "text-[#40534A] dark:text-[#E9F5EF]";

export const accentText = "text-[#187A63] dark:text-[#D6A85C]";

export const errorText = "text-rose-600 dark:text-rose-300";

/* ---------- Buttons ---------- */

export const buttonBase =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition duration-200 focus:outline-none focus:ring-2 focus:ring-[#187A63]/30 disabled:cursor-not-allowed disabled:opacity-50";

// colours only, so every page can add its own padding / size

export const neutralTone =
  "border-[#DFEAE3] bg-white text-[#40534A] hover:border-[#187A63]/50 hover:bg-[#E9F5EF] hover:text-[#123C35] dark:border-white/10 dark:bg-white/5 dark:text-[#E9F5EF] dark:hover:border-[#D6A85C]/50 dark:hover:bg-white/10 dark:hover:text-white";

export const primaryTone =
  "border-[#187A63] bg-[#187A63] text-white shadow-sm hover:-translate-y-0.5 hover:border-[#146B58] hover:bg-[#146B58] hover:shadow-md dark:border-[#D6A85C]/60 dark:bg-[#187A63] dark:text-white dark:hover:border-[#D6A85C] dark:hover:bg-[#209579]";

export const dangerTone =
  "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20";

export const neutralButton = `${buttonBase} ${neutralTone}`;

export const primaryButton = `${buttonBase} ${primaryTone}`;

export const dangerButton = `${buttonBase} ${dangerTone}`;

// the big "Add Product" / "Create Product" / "Save Changes" size

export const bigButton = "px-5 py-3 text-sm font-bold";

// "+" button next to the tag input

export const iconAddButton =
  "w-[46px] shrink-0 cursor-pointer rounded-xl border text-[22px] text-white transition focus:outline-none focus:ring-2 focus:ring-[#187A63]/40 border-[#187A63] bg-[#187A63] hover:bg-[#146B58] dark:border-[#D6A85C]/50 dark:bg-[#187A63] dark:hover:bg-[#209579]";

/* ---------- Form controls ---------- */

export const input =
  "w-full min-w-0 rounded-xl border px-3.5 py-3 text-sm outline-none transition focus:ring-2 border-[#DFEAE3] bg-[#F8FBF8] text-[#173D34] placeholder:text-[#94A69C] focus:border-[#187A63] focus:ring-[#187A63]/15 dark:border-white/10 dark:bg-[#0B2924] dark:text-white dark:placeholder:text-[#829B90] dark:focus:border-[#D6A85C] dark:focus:ring-[#D6A85C]/15";

export const optionClass =
  "bg-white text-[#173D34] dark:bg-[#0B2924] dark:text-white";

export const searchWrap =
  "flex min-w-[220px] flex-1 items-center gap-3 rounded-2xl border px-4 transition focus-within:ring-2 border-[#DFEAE3] bg-white focus-within:border-[#187A63] focus-within:ring-[#187A63]/15 dark:border-white/10 dark:bg-[#0B2924]/80 dark:focus-within:border-[#D6A85C] dark:focus-within:ring-[#D6A85C]/15";

export const checkLabel =
  "flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition border-[#DFEAE3] bg-white text-[#40534A] has-[:checked]:border-[#187A63] has-[:checked]:bg-[#E9F5EF] dark:border-white/10 dark:bg-white/5 dark:text-[#E9F5EF] dark:has-[:checked]:border-[#D6A85C]/60 dark:has-[:checked]:bg-[#D6A85C]/10";

export const dropZone =
  "flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition border-[#C9D9CE] bg-[#F8FBF8] text-[#40534A] focus-within:border-[#187A63] hover:border-[#187A63] dark:border-white/20 dark:bg-white/5 dark:text-white dark:focus-within:border-[#D6A85C] dark:hover:border-[#D6A85C]";

/* ---------- Chips, thumbnails, misc ---------- */

export const chip =
  "border border-[#DFEAE3] bg-[#F5F8F5] text-[#64796E] dark:border-white/10 dark:bg-white/5 dark:text-[#CBEADE]";

export const tagPill =
  "border border-[#B8D9C6] bg-[#E9F5EF] text-[#123C35] dark:border-[#D6A85C]/40 dark:bg-[#D6A85C]/10 dark:text-[#F2D9A8]";

export const thumbCard =
  "overflow-hidden rounded-2xl border border-[#DFEAE3] bg-[#F8FBF8] dark:border-white/10 dark:bg-[#0B2924]";

export const thumbCardNew =
  "overflow-hidden rounded-2xl border border-[#187A63]/40 bg-[#E9F5EF] dark:border-[#D6A85C]/40 dark:bg-[#0B2924]";

export const imageBg =
  "bg-gradient-to-br from-[#F1F6F2] to-[#DFEAE3] dark:from-[#17483D] dark:to-[#0B2924]";

export const roundImageButton =
  "grid cursor-pointer place-items-center rounded-full bg-white/95 text-[#173D34] shadow-md transition hover:bg-[#187A63] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#187A63]/40";

export const spinner =
  "animate-spin rounded-full border-4 border-[#DFEAE3] border-t-[#187A63] dark:border-white/10 dark:border-t-[#D6A85C]";

export const errorBadge =
  "grid place-items-center rounded-full text-xl font-bold bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300";

export const featuredBadge =
  "inline-flex items-center gap-1 rounded-full bg-[#D6A85C] text-[#123C35] font-bold shadow-md";

export const stockOk =
  "bg-[#E0F2E8] text-[#187A63]";

export const stockOut =
  "bg-rose-100 text-rose-700";

export const backdrop =
  "fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#123C35]/50 p-4 backdrop-blur-md dark:bg-black/75";

/* ---------- Stat cards ---------- */

export const statTones = {
  green: {
    card: "border-[#C9E3D4] bg-gradient-to-br from-[#E9F5EF] to-[#CDE8D8] dark:border-emerald-400/30 dark:from-[#17483D] dark:to-[#0B2924] dark:shadow-[0_0_24px_rgba(24,122,99,0.16)]",
    icon: "bg-[#187A63] text-white",
    badge: "bg-[#D1E9DA] text-[#146B58] dark:bg-emerald-500/15 dark:text-emerald-300",
    bar: "from-[#187A63] to-[#52A88B]",
  },

  purple: {
    card: "border-violet-200 bg-gradient-to-br from-[#F2EEFC] to-[#E6DFFA] dark:border-violet-400/30 dark:from-[#29213F] dark:to-[#151326] dark:shadow-[0_0_24px_rgba(139,92,246,0.12)]",
    icon: "bg-[#8B5CF6] text-white",
    badge: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
    bar: "from-[#8B5CF6] to-[#A78BFA]",
  },

  orange: {
    card: "border-amber-200 bg-gradient-to-br from-[#FFF5E4] to-[#FBE7C5] dark:border-amber-400/30 dark:from-[#3A2D18] dark:to-[#201A10] dark:shadow-[0_0_24px_rgba(214,168,92,0.12)]",
    icon: "bg-[#C58A2B] text-white",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
    bar: "from-[#D6A85C] to-[#F0C36D]",
  },

  pink: {
    card: "border-pink-200 bg-gradient-to-br from-[#FCEEF5] to-[#F8DCEB] dark:border-pink-400/30 dark:from-[#3A1D2D] dark:to-[#20131B] dark:shadow-[0_0_24px_rgba(236,72,153,0.12)]",
    icon: "bg-[#DB6A9F] text-white",
    badge: "bg-pink-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
    bar: "from-[#DB6A9F] to-[#F09BC1]",
  },
};