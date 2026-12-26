import { useKubeLab, SCENARIOS } from "./store.js";
import { humanizeMemory } from "./engine/resources.js";

const PHASE_COLORS: Record<string, string> = {
  Ready: "#15857A",
  Running: "#C49B72",
  Terminating: "#B87472",
};

export default function App() {
  const [state, dispatch] = useKubeLab();
  const { spec, state: rollout, resources, validation } = state;
  const scenario = SCENARIOS[state.scenario];

  return (
    <div className="kubelab">
      <header className="kl-header">
        <div>
          <span className="kl-kicker">KUBELAB SANDBOX</span>
          <h1>Deployment rollout simulator</h1>
          <p className="kl-sub">
            Deterministic client-side simulation of a rolling update under probe control - the Chapter 8
            choreography, runnable without a cluster.
          </p>
        </div>
        <div className="kl-badges">
          <span className="kl-badge">client-side sandbox</span>
          <span className="kl-badge">deterministic engine</span>
        </div>
      </header>

      <section className="kl-grid">
        <div className="kl-panel">
          <h2>Scenario</h2>
          <select
            aria-label="Scenario"
            value={state.scenario}
            onChange={e => dispatch({ type: "setScenario", scenario: e.target.value })}
          >
            {Object.entries(SCENARIOS).map(([key, s]) => (
              <option key={key} value={key}>{s.label}</option>
            ))}
            {state.scenario === "rollback" && <option value="rollback">Rollback in progress</option>}
          </select>
          {scenario && <p className="kl-desc">{scenario.description}</p>}

          <div className="kl-field">
            <label htmlFor="replicas">replicas: {spec.replicas}</label>
            <input id="replicas" type="range" min={1} max={12} value={spec.replicas}
              onChange={e => dispatch({ type: "setReplicas", replicas: Number(e.target.value) })} />
          </div>
          <div className="kl-field-row">
            <div className="kl-field">
              <label htmlFor="surge">maxSurge</label>
              <input id="surge" type="number" min={0} max={4} value={spec.maxSurge}
                onChange={e => dispatch({ type: "setStrategy", maxSurge: Number(e.target.value), maxUnavailable: spec.maxUnavailable })} />
            </div>
            <div className="kl-field">
              <label htmlFor="unavail">maxUnavailable</label>
              <input id="unavail" type="number" min={0} max={4} value={spec.maxUnavailable}
                onChange={e => dispatch({ type: "setStrategy", maxSurge: spec.maxSurge, maxUnavailable: Number(e.target.value) })} />
            </div>
            <div className="kl-field">
              <label htmlFor="readiness">readiness ticks</label>
              <input id="readiness" type="number" min={1} max={10} value={spec.readinessTicks}
                onChange={e => dispatch({ type: "setReadinessTicks", ticks: Number(e.target.value) })} />
            </div>
          </div>
          <label className="kl-check">
            <input type="checkbox" checked={spec.readyAfterStart}
              onChange={e => dispatch({ type: "setReadyAfterStart", ready: e.target.checked })} />
            new pods pass readiness
          </label>

          <div className="kl-actions">
            <button onClick={() => dispatch({ type: "step" })}>Step one tick</button>
            <button onClick={() => dispatch({ type: "runAll" })}>Run to completion</button>
            <button onClick={() => dispatch({ type: "rollback" })}>Rollback (undo)</button>
            <button className="kl-ghost" onClick={() => dispatch({ type: "reset" })}>Reset sandbox</button>
          </div>
        </div>

        <div className="kl-panel">
          <h2>Resources (requests &amp; limits)</h2>
          <div className="kl-field-row">
            {(["cpuRequest", "cpuLimit", "memRequest", "memLimit"] as const).map(f => (
              <div className="kl-field" key={f}>
                <label htmlFor={f}>{f}</label>
                <input id={f} value={resources[f]}
                  onChange={e => dispatch({ type: "setResource", field: f, value: e.target.value })} />
              </div>
            ))}
          </div>
          {validation.errors.length > 0 && (
            <ul className="kl-errors" role="alert">
              {validation.errors.map(err => <li key={err}>{err}</li>)}
            </ul>
          )}
          {validation.ok && validation.warnings.length > 0 && (
            <ul className="kl-warnings">
              {validation.warnings.map(w => <li key={w}>{w}</li>)}
            </ul>
          )}
          {validation.ok && (
            <p className="kl-desc mono">
              reserved per pod: {validation.parsed.cpuReq}m CPU · {humanizeMemory(validation.parsed.memReq)} mem
            </p>
          )}
        </div>
      </section>

      <section className="kl-panel">
        <div className="kl-status-row">
          <h2>Pods (tick {rollout.tick})</h2>
          <span className={`kl-status kl-status-${rollout.status}`}>rollout: {rollout.status}</span>
          <span className="kl-mono-chip">
            available {rollout.available}/{rollout.replicas} · updated {rollout.updatedReady} · old {rollout.oldRemaining}
          </span>
        </div>
        <div className="kl-pods">
          {rollout.pods.map(p => (
            <div key={p.id} className="kl-pod" data-testid="pod"
              style={{ borderColor: PHASE_COLORS[p.phase] }}>
              <span className="kl-pod-id mono">{p.id}</span>
              <span className="kl-pod-phase" style={{ color: PHASE_COLORS[p.phase] }}>{p.phase}</span>
              <span className="kl-pod-img mono">{p.generation === 1 ? rollout.newImage : rollout.oldImage}</span>
            </div>
          ))}
        </div>
        {rollout.status === "stalled" && (
          <p className="kl-stalled" role="status">
            Stalled: new pods never pass readiness. This is why the readiness probe is the contract -
            fix the probe (or the image), then Rollback to recover. See Chapter 8 and Workbook Lab 8.
          </p>
        )}
      </section>

      <section className="kl-panel">
        <h2>Events</h2>
        <ol className="kl-events" aria-label="rollout events">
          {[...rollout.events].reverse().slice(0, 40).map((ev, i) => (
            <li key={`${ev.tick}-${ev.kind}-${i}`} className={`kl-ev kl-ev-${ev.kind}`}>
              <span className="mono">t{String(ev.tick).padStart(3, "0")}</span> {ev.message}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
