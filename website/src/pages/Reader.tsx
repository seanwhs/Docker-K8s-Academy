import { useMemo, useState } from "react";
import book from "../data/book.json";
import tuts from "../data/tutorials.json";
import guide from "../data/guide.json";
import { SectionTitle, Input, Badge } from "../components/ui.js";
import { CodeBlock } from "../components/CodeBlock.js";
import { loadRecord, saveRecord, MasteryRecord } from "../lib/tracker.js";

type Source = "book" | "tutorials" | "guide";
type Rigor = "applied" | "analytical" | "deep-dive";

interface Block {
  kind: string;
  text?: string;
  title?: string;
  items?: string[];
  questions?: string[];
  lines?: string[];
  caption?: string | null;
  cap?: string | null;
  src?: string;
  headers?: string[];
  rows?: string[][];
  what?: string; why?: string; when?: string; how?: string;
}

function blockView(b: Block, key: number) {
  switch (b.kind) {
    case "p": return <p key={key}>{b.text}</p>;
    case "h2": return <h3 key={key} className="mt-6 font-heading text-xl font-bold text-teal-deep">{b.text}</h3>;
    case "h3": return <h4 key={key} className="mt-4 font-heading font-bold text-ink">{b.text}</h4>;
    case "bullets":
      return (
        <ul key={key} className="mb-3 list-disc space-y-1 pl-6 text-[14.5px]">
          {b.items!.map((it, i) => <li key={i}>{it}</li>)}
        </ul>
      );
    case "fourq":
      return (
        <div key={key} className="my-4 rounded-xl border-l-4 border-teal bg-teal/5 p-4 text-sm">
          <p className="font-heading font-bold text-teal-deep">The Four-Question Framework</p>
          <p className="mt-2"><strong>What is it?</strong> {b.what}</p>
          <p><strong>Why does it matter?</strong> {b.why}</p>
          <p><strong>When do I reach for it?</strong> {b.when}</p>
          <p><strong>How does it work?</strong> {b.how}</p>
        </div>
      );
    case "box":
      return (
        <div key={key} className="my-4 rounded-xl border-l-4 border-teal bg-teal/5 p-4">
          <p className="font-heading text-sm font-bold text-teal-deep">{b.title}</p>
          <p className="mt-1 text-sm">{b.text}</p>
        </div>
      );
    case "pitfall":
      return (
        <div key={key} className="my-4 rounded-xl border-l-4 border-flame bg-flame-soft p-4">
          <p className="font-heading text-sm font-bold text-flame">Pitfall alert</p>
          <p className="mt-1 text-sm">{b.text}</p>
        </div>
      );
    case "deep":
      return (
        <div key={key} data-rigor="deep-dive" className="my-4 rounded-xl border border-teal/40 bg-paper p-4">
          <p className="font-heading text-sm font-bold text-teal-deep">Deep-Dive (formal tier)</p>
          <p className="mt-1 text-sm">{b.text}</p>
        </div>
      );
    case "code": return <CodeBlock key={key} lines={b.lines!} caption={b.caption} />;
    case "img":
      return (
        <figure key={key} className="my-5 text-center">
          <img src={`${import.meta.env.BASE_URL.replace(/\/$/, "")}${b.src}`} alt={b.caption || "figure"} className="mx-auto max-w-full rounded-lg border border-line" loading="lazy" />
          {b.caption && <figcaption className="mt-1 text-xs italic text-muted">{b.caption}</figcaption>}
        </figure>
      );
    case "table":
      return (
        <figure key={key} className="my-5">
          {b.cap && <figcaption className="mb-1 text-xs font-semibold text-ink">{b.cap}</figcaption>}
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[480px] border-collapse text-sm">
              <thead>
                <tr className="bg-teal text-white">
                  {b.headers!.map(h => <th key={h} className="px-3 py-2 text-left font-semibold">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {b.rows!.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-paper" : "bg-white"}>
                    {row.map((cell, j) => <td key={j} className="border-t border-line px-3 py-2 align-top">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </figure>
      );
    case "takeaway":
      return (
        <div key={key} className="my-5 rounded-xl border border-teal/40 bg-teal/5 p-4">
          <p className="font-heading text-sm font-bold text-teal-deep">Key takeaways</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {b.items!.map((it, i) => <li key={i}>{it}</li>)}
          </ul>
        </div>
      );
    case "checkpoint":
      return (
        <div key={key} className="my-5 rounded-xl border-l-4 border-flame bg-flame-soft p-4">
          <p className="font-heading text-sm font-bold text-flame">Checkpoint - answer before moving on</p>
          <ul className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {b.questions!.map((q, i) => <li key={i}>{q} <span className="text-muted">(Answer in Appendix A.)</span></li>)}
          </ul>
        </div>
      );
    default: return null;
  }
}

export default function Reader() {
  const [source, setSource] = useState<Source>("book");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(1);
  const [record, setRecord] = useState<MasteryRecord>(() => loadRecord());

  const rigor: Rigor = (record.rigor[String(active)] as Rigor) || "applied";
  const setRigor = (level: Rigor) => setRecord(saveRecord({ ...record, rigor: { ...record.rigor, [String(active)]: level } }));

  const chapter = book.chapters.find(c => c.num === active) ?? book.chapters[0];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (source === "book") {
      return book.chapters
        .filter(c => !q || c.title.toLowerCase().includes(q) || c.blocks.some(b => JSON.stringify(b).toLowerCase().includes(q)))
        .map(c => ({ id: c.num, label: `Chapter ${c.num}: ${c.title}` }));
    }
    if (source === "tutorials") {
      return tuts.tutorials
        .filter(t => !q || t.title.toLowerCase().includes(q))
        .map(t => ({ id: t.file, label: t.title }));
    }
    return guide.modules
      .filter(m => !q || (m.title + m.sum).toLowerCase().includes(q))
      .map(m => ({ id: m.m, label: `${m.m} - ${m.title}` }));
  }, [source, query]);

  const visibleBlocks = useMemo(() => {
    if (rigor === "applied") {
      return chapter.blocks.filter(b => b.kind !== "deep");
    }
    return chapter.blocks;
  }, [chapter, rigor]);

  return (
    <div>
      <SectionTitle
        kicker="READER"
        title="Read everything in one place"
        sub="Main book, tutorial series, and the student guide - with search, filters, syntax highlighting, and per-chapter rigor toggles persisted to your tracker."
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex rounded-lg border border-line bg-white p-1" role="tablist" aria-label="Content source">
          {(["book", "tutorials", "guide"] as Source[]).map(s => (
            <button
              key={s}
              role="tab"
              aria-selected={source === s}
              data-testid={`source-${s}`}
              onClick={() => setSource(s)}
              className={`rounded-md px-3 py-1.5 text-sm capitalize ${source === s ? "bg-teal text-white" : "text-muted"}`}
            >
              {s === "book" ? "Main book" : s === "tutorials" ? "Tutorials" : "Student guide"}
            </button>
          ))}
        </div>
        <div className="w-64">
          <Input
            placeholder="Search titles and content…"
            aria-label="Search content"
            value={query}
            data-testid="reader-search"
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-1.5">
          <span className="text-xs font-semibold uppercase text-muted">Rigor</span>
          {(["applied", "analytical", "deep-dive"] as Rigor[]).map(level => (
            <button
              key={level}
              data-testid={`rigor-${level}`}
              onClick={() => setRigor(level)}
              className={`rounded-md px-2 py-1 text-xs capitalize ${rigor === level ? "bg-teal text-white" : "text-muted hover:bg-paper"}`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <nav aria-label="Chapters" className="max-h-[70vh] space-y-1 overflow-y-auto rounded-xl border border-line bg-white p-3">
          {results.map(r => {
            const isNum = typeof r.id === "number";
            const isActive = source === "book" && isNum ? r.id === active : false;
            return (
              <button
                key={String(r.id)}
                onClick={() => { if (source === "book" && isNum) setActive(r.id as number); }}
                className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${isActive ? "bg-teal/10 font-semibold text-teal-deep" : "text-muted hover:bg-paper"}`}
              >
                {r.label}
              </button>
            );
          })}
          {results.length === 0 && <p className="p-3 text-sm text-muted">No matches for “{query}”.</p>}
        </nav>

        <article className="prose-book max-w-none rounded-xl border border-line bg-white p-6">
          <div className="mb-4 border-b border-line pb-3">
            <Badge tone="flame">Draft Edition</Badge>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-ink">
              {source === "book" ? `Chapter ${chapter.num}: ${chapter.title}` : results[0]?.label || "Selection"}
            </h2>
            {source === "book" && (
              <p className="mt-1 text-xs text-muted">
                Rigor level: <strong className="capitalize">{rigor}</strong>
                {rigor === "applied" && " - Deep-Dive boxes are hidden; switch to Analytical or Deep-Dive to see them."}
              </p>
            )}
            {source === "tutorials" && (
              <div className="mt-3">
                {tuts.tutorials.map(t => (
                  <details key={t.file} className="mb-2 rounded-lg border border-line p-3" open={t.file.endsWith("part-08-deployments.md")}>
                    <summary className="cursor-pointer text-sm font-semibold text-teal-deep">{t.title}</summary>
                    <p className="mt-1 text-xs text-muted">{t.status}</p>
                    <ol className="mt-2 list-decimal pl-5 text-sm">
                      {t.steps.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                    <a className="mt-2 inline-block text-xs text-teal underline" href={`${import.meta.env.BASE_URL.replace(/\/$/, "")}${t.url}`} download>Download markdown</a>
                  </details>
                ))}
              </div>
            )}
            {source === "guide" && (
              <div className="mt-3">
                <p className="font-heading font-bold text-teal-deep">Preparation checklist</p>
                <ul className="list-disc pl-5 text-sm">
                  {guide.prep.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
                <div className="mt-4 space-y-3">
                  {guide.modules.map(m => (
                    <div key={m.m} className="rounded-lg border border-line p-3">
                      <p className="text-sm font-semibold text-ink">{m.m} - {m.title} <Badge tone="grey">{m.lab}</Badge></p>
                      <p className="mt-1 text-sm text-muted">{m.sum}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 font-heading font-bold text-teal-deep">Glossary (the working twelve)</p>
                <table className="mt-1 w-full text-sm">
                  <tbody>
                    {guide.glossary.map(([term, def]) => (
                      <tr key={term} className="border-t border-line">
                        <td className="py-1 pr-3 font-semibold align-top">{term}</td>
                        <td className="py-1">{def}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {source === "book" && visibleBlocks.map((b, i) => blockView(b as Block, i))}
        </article>
      </div>
    </div>
  );
}
