import { Suspense, lazy, useEffect, useState, Component, ReactNode } from "react";
import { SectionTitle, Button, Card } from "../components/ui.js";

const ClusterScene = lazy(() => import("../components/ClusterScene.js"));

/** Fallback shown on load failure OR WebGL context loss - never an infinite spinner. */
function SceneFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="text-center" data-testid="scene-fallback">
      <i className="material-icons text-4xl text-teal" aria-hidden>view_in_ar</i>
      <h2 className="mt-2 font-heading text-lg font-bold">3D scene unavailable - 2D you can rely on</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        WebGL is unavailable or the context was lost on this device/browser. The cluster concepts are
        unaffected: control plane in the middle, workers around it, pods on the workers. Retry, or use
        the architecture diagram in the Reader (Chapter 6).
      </p>
      <div className="mx-auto mt-4 flex max-w-sm flex-wrap justify-center gap-2">
        {["Control plane", "node A", "node B"].map(n => (
          <span key={n} className="rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-teal-deep">{n}</span>
        ))}
      </div>
      <Button className="mt-4" variant="ghost" onClick={onRetry} data-testid="scene-retry">Retry 3D</Button>
    </Card>
  );
}

interface ErrorBoundaryState { failed: boolean; }
class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Game3D() {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [webglLost, setWebglLost] = useState(false);

  useEffect(() => {
    const onLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
      setFailed(true);
    };
    window.addEventListener("webglcontextlost", onLost);
    return () => window.removeEventListener("webglcontextlost", onLost);
  }, []);

  const retry = () => {
    setWebglLost(false);
    setFailed(false);
    setAttempt(a => a + 1);
  };

  return (
    <div>
      <SectionTitle
        kicker="INTERACTIVE 3D"
        title="Cluster Command"
        sub="A React Three Fiber scene tied to the program's core concepts: schedule pods onto nodes, watch them go Ready, and roll a new version through the fleet. Lazy-loaded per route with an explicit non-crashing fallback."
      />
      <div className="rounded-2xl border border-line bg-white p-4" style={{ height: 520 }}>
        {failed ? (
          <SceneFallback onRetry={retry} />
        ) : (
          <Suspense fallback={
            <div className="flex h-full items-center justify-center" data-testid="scene-loading">
              <p className="text-sm text-muted">Loading the 3D scene…</p>
            </div>
          }>
            <SceneBoundary onFail={() => setFailed(true)}>
              <ClusterScene key={attempt} />
            </SceneBoundary>
          </Suspense>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">
        Controls: drag to orbit, scroll to zoom, buttons to deploy and roll out. If the scene fails to load
        you get the 2D fallback above - never a blank page or an endless spinner
        {webglLost ? " (WebGL context was lost; retry restores it)." : "."}
      </p>
    </div>
  );
}
