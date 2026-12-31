import { useEffect, useState } from "react";

const DISMISS_KEY = "pwa_install_dismissed_v1";

export default function InstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [showManualHint, setShowManualHint] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const onBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      setShowManualHint(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    setShowManualHint(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
        setShowManualHint(false);
      }
      return;
    }
    setShowManualHint((prev) => !prev);
  };

  if (isInstalled || dismissed) return null;

  return (
    <div
      role="dialog"
      aria-label="Install Mobile App"
      style={{
        position: "fixed",
        left: "16px",
        bottom: "16px",
        zIndex: 9999,
        width: "min(360px, calc(100vw - 32px))",
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "14px",
        boxShadow: "0 12px 32px rgba(15, 23, 42, 0.16)",
        padding: "14px 16px",
        color: "#0f172a",
      }}
    >
      <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
        <img
          src="/logo.png"
          alt="Mobile App icon"
          width={48}
          height={48}
          style={{
            borderRadius: "10px",
            objectFit: "cover",
            border: "1px solid #e2e8f0",
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
            }}
          >
            <strong style={{ fontSize: "15px", lineHeight: 1.25 }}>
              Install Mobile App
            </strong>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close install prompt"
              style={{
                background: "transparent",
                border: "none",
                color: "#64748b",
                fontSize: "18px",
                lineHeight: 1,
                cursor: "pointer",
                padding: "2px 6px",
              }}
            >
              ×
            </button>
          </div>
          <p
            style={{
              margin: "4px 0 12px",
              fontSize: "13px",
              lineHeight: 1.4,
              color: "#475569",
            }}
          >
            Open your reports in one tap, full screen, from your home screen or
            app list.
          </p>

          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              type="button"
              onClick={handleInstall}
              style={{
                background: "#0f172a",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "8px 14px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Install app
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              style={{
                background: "#ffffff",
                color: "#0f172a",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                padding: "8px 14px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Not now
            </button>
          </div>

          {showManualHint && !deferredPrompt && (
            <p
              style={{
                margin: "10px 0 0",
                fontSize: "12px",
                lineHeight: 1.35,
                color: "#0f766e",
              }}
            >
              Browser prompt isn&apos;t ready yet: open ⋮ menu →{" "}
              <strong>Add to Home screen</strong> or <strong>Install app</strong>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
