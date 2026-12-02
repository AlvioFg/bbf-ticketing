"use client";

import Image from "next/image";
import {
  AVATAR_KEYS,
  AVATAR_LABELS,
  avatarSrc,
  type AvatarKey,
} from "@/lib/avatars";

export function AvatarPicker({
  current,
  onSelect,
  onClose,
}: {
  current: string;
  onSelect: (key: AvatarKey) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="bbf-modal-backdrop"
      role="dialog"
      aria-modal
      aria-labelledby="avatar-picker-title"
      onClick={onClose}
    >
      <div
        className="bbf-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="avatar-picker-title" className="text-center text-lg font-bold">
          Pilih avatar
        </h2>
        <p className="mt-1 text-center text-sm text-white/75">
          Pilih satu dari avatar yang tersedia
        </p>
        <div className="mt-5 grid grid-cols-3 gap-4">
          {AVATAR_KEYS.map((key) => {
            const selected = key === current;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelect(key)}
                className={`bbf-avatar-option ${selected ? "is-selected" : ""}`}
                title={AVATAR_LABELS[key]}
              >
                <Image
                  src={avatarSrc(key)}
                  alt={AVATAR_LABELS[key]}
                  width={72}
                  height={72}
                  className="h-[72px] w-[72px] rounded-full"
                />
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="bbf-btn-ghost mt-6 w-full"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
