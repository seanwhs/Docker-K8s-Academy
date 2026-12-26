import { useMemo, useState } from "react";
import { SectionTitle, Button, Card, Badge } from "../components/ui.js";
import quizBank from "../data/quizBank.json";
import { loadRecord, saveRecord, setLab, resetRecord, exportJson, exportCsv, importJson, download, MasteryRecord } from "../lib/tracker.js";

interface QuizItem { id: string; chapter: number; difficulty: string; q: string; options: string[]; answer: number; rationale: string; }
const BANK = quizBank as { version: number; items: QuizItem[] };

const LABS = Array.from({ length: 16 }, (_, i) => ({ id: `lab-${i + 1}`, label: `Lab ${i + 1}` }));

export default function Mastery() {
  const [record, setRecord] = useState<MasteryRecord>(() => loadRecord());
  const [importError, setImportError] = useState<string | null>(null);
  const [chapter, setChapter] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [examMode, setExamMode] = useState(false);

  const items = useMemo(() => BANK.items.filter(i => i.chapter === chapter), [chapter]);
  const score = items.reduce((acc, item) => acc + (answers[item.id] === item.answer ? 1 : 0), 0);

  const submit = () => {
    setSubmitted(true);
    if (examMode) {
      window.setTimeout(() => setExamMode(false), 400);
    }
    const updated = saveRecord({
      ...record,
      quizScores: { ...record.quizScores, [`chapter-${chapter}`]: { score, total: items.length, at: new Date().toISOString() } },
    });
    setRecord(updated);
  };

  const doImport = (file: File) => {
    setImportError(null);
    file.text().then(text => {
      try {
        setRecord(importJson(text));
        setNotice(`Progress imported at ${new Date().toLocaleTimeString()}.`);
      } catch (e) {
        setImportError((e as Error).message);
      }
    });
  };
  const [notice, setNotice] = useState<string | null>(null);

  const visitedCount = Object.keys(record.visited).length;
  const labDone = Object.entries(record.labs).filter(([, v]) => v).length;
  const quizzes = Object.entries(record.quizScores);
  const totalPoints = quizzes.reduce((a, [, v]) => a + v.score, 0);
  const totalMax = quizzes.reduce((a, [, v]) => a + v.total, 0);

  return (
    <div>
      <SectionTitle
        kicker="MASTERY TRACKER"
        title="Your progress, your machine"
        sub="Visited routes, lab completion, checkpoints, and quiz scores live in localStorage. Export as JSON or CSV, import to restore, reset to start fresh."
      />

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        {[["Routes visited", String(visitedCount)], ["Labs completed", `${labDone}/16`], ["Quizzes taken", String(quizzes.length)], ["Quiz points", `${totalPoints}/${totalMax || 0}`]].map(([label, value]) => (
          <Card key={label}>
            <p className="font-mono text-2xl font-bold text-teal-deep" data-testid="stat-value">{value}</p>
            <p className="text-xs text-muted">{label}</p>
          </Card>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Button variant="ghost" data-testid="export-json" onClick={() => download("mastery-export.json", exportJson(record), "application/json")}>Export JSON</Button>
        <Button variant="ghost" onClick={() => download("mastery-export.csv", exportCsv(record), "text/csv")}>Export CSV</Button>
        <label className="inline-flex cursor-pointer items-center rounded-lg border border-line bg-white px-4 py-2 text-sm text-teal-deep hover:bg-paper">
          Import JSON
          <input type="file" accept="application/json" className="hidden" aria-label="Import mastery JSON"
            onChange={e => e.target.files?.[0] && doImport(e.target.files[0])} />
        </label>
        <Button variant="ghost" data-testid="print-worksheet" onClick={() => window.print()}>Print worksheet</Button>
        <Button variant="ghost" data-testid="export-bank" onClick={() => download("problem-bank.json", JSON.stringify(BANK, null, 2), "application/json")}>Export problem bank (JSON)</Button>
        <Button variant="accent" data-testid="reset-tracker" onClick={() => { setRecord(resetRecord()); setNotice("Tracker reset."); }}>Reset tracker</Button>
      </div>
      {importError && <div role="alert" className="mb-3 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700">{importError}</div>}
      {notice && <div role="status" className="mb-3 rounded-lg border border-teal/40 bg-teal/5 px-4 py-2 text-sm text-teal-deep">{notice}</div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-heading text-lg font-bold">Lab completion</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {LABS.map(lab => (
              <label key={lab.id} className="flex items-center gap-2 rounded-lg border border-line px-2 py-1.5 text-sm">
                <input
                  type="checkbox"
                  data-testid={`lab-${lab.id}`}
                  checked={!!record.labs[lab.id]}
                  onChange={e => setRecord(setLab(record, lab.id, e.target.checked))}
                />
                {lab.label}
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">Grading rubrics live in the companion workbook; the tracker mirrors completion, not the rubric.</p>
        </Card>

        <Card>
          <h2 className="font-heading text-lg font-bold">Quiz bank</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select aria-label="Quiz chapter" value={chapter} onChange={e => { setChapter(Number(e.target.value)); setAnswers({}); setSubmitted(false); }}
              className="rounded-lg border border-line px-3 py-2 text-sm">
              {Array.from(new Set(BANK.items.map(i => i.chapter))).map(ch => (
                <option key={ch} value={ch}>Chapter {ch}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-muted">
              <input type="checkbox" checked={examMode} onChange={e => setExamMode(e.target.checked)} data-testid="exam-mode" />
              Exam mode (hide explanations until submit)
            </label>
            <Badge tone="grey">{items.length} questions</Badge>
          </div>
          <ol className="mt-4 space-y-4">
            {items.map((item, idx) => (
              <li key={item.id}>
                <p className="text-sm font-semibold text-ink">{idx + 1}. {item.q}</p>
                <div className="mt-2 space-y-1">
                  {item.options.map((opt, oi) => {
                    const chosen = answers[item.id] === oi;
                    const correct = item.answer === oi;
                    const showTruth = submitted || (!examMode && chosen);
                    return (
                      <label key={oi} className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-1.5 text-sm ${
                        showTruth && correct ? "border-teal bg-teal/5" : showTruth && chosen && !correct ? "border-red-300 bg-red-50" : "border-line bg-white"
                      }`}>
                        <input
                          type="radio"
                          name={item.id}
                          checked={chosen}
                          onChange={() => setAnswers({ ...answers, [item.id]: oi })}
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
                {(submitted || (!examMode && answers[item.id] !== undefined)) && (
                  <p className="mt-1 text-xs text-muted" data-testid={`rationale-${item.id}`}>
                    <strong>{answers[item.id] === item.answer ? "Correct." : "Not quite."}</strong> {item.rationale}
                  </p>
                )}
              </li>
            ))}
          </ol>
          <div className="mt-4 flex items-center gap-3">
            <Button onClick={submit} disabled={Object.keys(answers).length < items.length} data-testid="submit-quiz">Submit answers</Button>
            {submitted && (
              <p className="text-sm font-semibold text-teal-deep" data-testid="quiz-score">
                Score: {score}/{items.length} {score === items.length && "- mastery!"}
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
