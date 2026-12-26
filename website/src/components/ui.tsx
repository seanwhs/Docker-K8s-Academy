import { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "accent" };
export function Button({ variant = "primary", className = "", ...rest }: ButtonProps) {
  const base = "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50";
  const styles = {
    primary: "bg-teal text-white hover:bg-teal-deep",
    accent: "bg-flame text-white hover:opacity-90",
    ghost: "border border-line bg-white text-teal-deep hover:bg-paper",
  }[variant];
  return <button className={`${base} ${styles} ${className}`} {...rest} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white p-5 ${className}`}>{children}</div>;
}

export function Badge({ children, tone = "teal" }: { children: ReactNode; tone?: "teal" | "flame" | "grey" }) {
  const tones = {
    teal: "bg-teal/10 text-teal-deep border-teal/30",
    flame: "bg-flame-soft text-flame border-flame/40",
    grey: "bg-paper text-muted border-line",
  }[tone];
  return <span className={`inline-block rounded-full border px-3 py-0.5 text-xs font-medium ${tones}`}>{children}</span>;
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
      <span
        role="switch"
        aria-checked={checked}
        tabIndex={0}
        data-testid="rigor-switch"
        onClick={() => onChange(!checked)}
        onKeyDown={e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); onChange(!checked); } }}
        className={`relative h-5 w-9 rounded-full transition-colors ${checked ? "bg-teal" : "bg-line"}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? "left-4.5 translate-x-0.5" : "left-0.5"}`} />
      </span>
      {label}
    </label>
  );
}

export function Input({ className = "", ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-teal ${className}`} {...rest} />;
}

export function SectionTitle({ kicker, title, sub }: { kicker?: string; title: string; sub?: string }) {
  return (
    <div className="mb-6">
      {kicker && <p className="kicker font-heading text-xs font-bold uppercase tracking-widest text-flame">{kicker}</p>}
      <h1 className="font-heading text-3xl font-extrabold text-ink">{title}</h1>
      {sub && <p className="mt-2 max-w-2xl text-sm text-muted">{sub}</p>}
    </div>
  );
}
