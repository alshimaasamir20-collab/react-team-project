import { bannerSwoosh } from "../styles/theme";

// The soft curved shapes on the right side of the big banner (see the design).
// Put it as the first child of an element that uses the `banner` class.
export default function BannerDecor() {
  return (
    <>
      <span
        aria-hidden="true"
        className={`${bannerSwoosh} -right-16 -top-28 h-80 w-[28rem] rotate-[24deg]`}
      />
      <span
        aria-hidden="true"
        className={`${bannerSwoosh} -bottom-40 right-24 h-72 w-96 -rotate-[14deg] opacity-70`}
      />
    </>
  );
}
