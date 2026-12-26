import { useEffect, useRef, useState } from "react";
import { SectionTitle, Button, Card, Badge } from "../components/ui.js";

export default function LiveDemo() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [online, setOnline] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const resetSandbox = () => setKey(k => k + 1);
  const toggleFullscreen = () => {
    const el = iframeRef.current?.parentElement;
    if (!document.fullscreenElement && el) {
      el.requestFullscreen?.().then(() => setFullscreen(true)).catch(() => setFullscreen(false));
    } else {
      document.exitFullscreen?.();
      setFullscreen(false);
    }
  };

  return (
    <div>
      <SectionTitle
        kicker="EMBEDDED LIVE APPLICATION"
        title="KubeLab sandbox"
        sub="The reference application bundled at /app (relative base) and rendered in a sandboxed iframe. Everything runs client-side - no cluster, no server."
      />

      {!online && (
        <div role="status" data-testid="offline-banner" className="mb-3 rounded-lg border border-flame bg-flame-soft px-4 py-2 text-sm text-flame">
          Running in client-side sandbox mode - you are offline, and that is fine: KubeLab is fully deterministic and needs no network.
        </div>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button onClick={resetSandbox} data-testid="app-reset">Reset / Sandbox State</Button>
        <Button
          variant="ghost"
          onClick={() => window.open(`${import.meta.env.BASE_URL}app/index.html`, "_blank")}
        >
          Open in new tab
        </Button>
        <Button variant="ghost" onClick={toggleFullscreen} data-testid="app-fullscreen">
          {fullscreen ? "Exit full-screen" : "Full-screen toggle"}
        </Button>
        <a
          className="rounded-lg border border-line bg-white px-4 py-2 text-sm text-teal-deep hover:bg-paper"
          href="#/reader"
        >
          View Source / Open Tutorial Step (Part 8)
        </a>
        <Badge tone="grey">sandboxed iframe</Badge>
        <Badge tone="teal">deterministic engine</Badge>
      </div>

      <div className={fullscreen ? "fixed inset-0 z-50 bg-white" : ""}>
        <iframe
          ref={iframeRef}
          data-testid="app-frame"
          title="KubeLab sandbox application"
          src={`${import.meta.env.BASE_URL}app/index.html?v=${key}`}
          className={`h-[720px] w-full rounded-xl border border-line bg-white ${fullscreen ? "h-screen" : ""}`}
          sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
        />
      </div>

      <Card className="mt-4 text-sm text-muted">
        <p className="font-heading font-bold text-ink">What this simulates</p>
        <p className="mt-1">
          The Chapter 8 rolling-update choreography: maxSurge/maxUnavailable under readiness control,
          retained ReplicaSets as rollback revisions, and the stall behaviour of a broken image
          (CrashLoopBackOff flavour). The engine is deterministic TypeScript - the same code the unit
          tests exercise in <span className="font-mono">app/src/engine</span>.
        </p>
      </Card>
    </div>
  );
}
