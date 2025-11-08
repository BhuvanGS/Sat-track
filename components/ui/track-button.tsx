"use client";

export function TrackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="
        px-5 py-2 rounded-md border font-light transition-duration-100
        curosor-pointer
        border-white
        text-white
        hover:bg-white
        hover:text-black
      "
      aria-label="Track Satellite"
    >
      {"Track Satellite"}
    </button>
  );
}
