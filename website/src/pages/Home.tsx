import { Link } from "react-router-dom";
import { Card, Badge, SectionTitle } from "../components/ui.js";

const FEATURES = [
  { to: "/reader", title: "Online reader", desc: "The full book, tutorials, and student guide with search, filters, syntax highlighting, and per-chapter rigor toggles.", icon: "menu_book" },
  { to: "/downloads", title: "Direct downloads", desc: "Main book, companion workbook, trainer and student guides, slide deck - docx, pdf, and pptx.", icon: "download" },
  { to: "/live-demo", title: "Live sandbox", desc: "KubeLab, the embedded rollout simulator: scale, deploy a broken image, and roll back - all client-side.", icon: "play_circle" },
  { to: "/game", title: "3D cluster", desc: "Cluster Command: an interactive React Three Fiber scene tied to scheduling and rollout concepts.", icon: "view_in_ar" },
  { to: "/library", title: "Content library", desc: "Drag-and-drop your own materials with validation, IndexedDB persistence, and manifest export.", icon: "library_books" },
  { to: "/mastery", title: "Mastery tracker", desc: "Visited routes, lab completion, quizzes with explanations, and JSON/CSV export of your progress.", icon: "track_changes" },
];

export default function Home() {
  return (
    <div>
      <section className="mb-10 rounded-3xl border border-line bg-white p-8 md:p-12">
        <div className="flex items-center gap-2">
          <Badge tone="flame">DOCKER &amp; KUBERNETES MASTERY PROGRAM</Badge>
          <Badge tone="grey">Draft Edition</Badge>
        </div>
        <h1 className="mt-4 font-heading text-4xl font-extrabold leading-tight text-ink md:text-5xl">
          From Container to <span className="text-teal">Cluster</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted">
          A hands-on mastery program for working engineers: fourteen chapters, sixteen labs, one capstone -
          from your first container to a GitOps-governed Kubernetes application with probes, resources,
          RBAC, dashboards, and a canary-gated release path. Everything FOSS, everything verifiable.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/reader" className="rounded-lg bg-teal px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-deep">Start reading</Link>
          <Link to="/live-demo" className="rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-medium text-teal-deep hover:bg-paper">Try the sandbox</Link>
          <Link to="/mastery" className="rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-medium text-teal-deep hover:bg-paper">Track mastery</Link>
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[["14", "chapters"], ["16", "labs"], ["26", "slide deck"], ["1", "capstone: Ship Mart"]].map(([n, l]) => (
            <div key={l} className="rounded-xl bg-paper p-4">
              <dt className="font-mono text-2xl font-bold text-teal-deep">{n}</dt>
              <dd className="text-xs text-muted">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      <SectionTitle kicker="WHAT IS INSIDE" title="Six ways to learn it" sub="The same journey in three formats, plus the tools that make progress visible." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(f => (
          <Link key={f.to} to={f.to} className="group">
            <Card className="h-full transition-shadow group-hover:shadow-md">
              <i className="material-icons text-teal" aria-hidden>{f.icon}</i>
              <h2 className="mt-2 font-heading text-lg font-bold text-ink">{f.title}</h2>
              <p className="mt-1 text-sm text-muted">{f.desc}</p>
            </Card>
          </Link>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border border-line bg-teal-deep p-8 text-white">
        <p className="font-heading text-xs font-bold uppercase tracking-widest text-flame">About the author</p>
        <h2 className="mt-2 font-heading text-2xl font-bold">Sean Wong</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/90">
          Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in
          Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations,
          designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore
          and regulated industries, he helps engineers and technical leaders move from experimental AI pilots
          to resilient production systems.
        </p>
        <Link to="/about" className="mt-4 inline-block text-sm font-medium text-flame underline">Licenses, notices, and attributions →</Link>
      </section>
    </div>
  );
}
