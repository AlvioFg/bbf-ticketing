import type { ReactNode } from "react";

/**
 * Mobile-first (iOS & Android): full bleed di ponsel nyata; Android Compact 412×917
 * di desktop/tablet. Dipakai global lewat AppDeviceRoot.
 */
export function DeviceFrame({
  children,
  className = "",
  screenClassName = "",
}: {
  children: ReactNode;
  className?: string;
  screenClassName?: string;
}) {
  return (
    <div className="bbf-device-viewport">
      <div
        className={`bbf-device-frame ${className}`.trim()}
        data-device="android-compact"
      >
        <div className={`bbf-device-screen ${screenClassName}`.trim()}>
          {children}
        </div>
      </div>
    </div>
  );
}
