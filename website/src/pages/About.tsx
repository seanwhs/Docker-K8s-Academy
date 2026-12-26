import { SectionTitle, Card, Badge } from "../components/ui.js";

export default function About() {
  return (
    <div>
      <SectionTitle kicker="ABOUT" title="The program, the author, and the licenses" />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="font-heading text-lg font-bold">About the author</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified
            Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering
            and cybersecurity operations, designing secure, AI-augmented systems for high-stakes
            environments. Through training in Singapore and regulated industries, he helps engineers and
            technical leaders move from experimental AI pilots to resilient production systems.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            This curriculum distils that practice: labs reuse the Begin/End structure of professional
            courseware, troubleshooting matrices come from real incidents, and the capstone rubric is the
            one used in classroom deliveries.
          </p>
        </Card>
        <Card>
          <h2 className="font-heading text-lg font-bold">Licensing</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Badge tone="teal">MIT</Badge> - all code: app, website, scripts, audit tooling, CI.</li>
            <li><Badge tone="teal">CC BY-SA 4.0</Badge> - book text, workbook, guides, slide deck text, figures and cartoons.</li>
            <li>Third-party package licenses are listed in THIRD_PARTY_NOTICES.md at the repository root.</li>
            <li>Media attributions (figures, photos) live in website/public/content/attributions.json.</li>
          </ul>
        </Card>
        <Card>
          <h2 className="font-heading text-lg font-bold">Curriculum grounding</h2>
          <p className="mt-3 text-sm text-muted">
            The curriculum is grounded in the uploaded reference corpus - four professional Docker/Kubernetes
            course repositories, six published Kubernetes books (used as topical grounding and a further
            reading list, not as source text), and a scraped sample training site (inspected for layout
            ideas only; all scraper artifacts were stripped and never shipped). Course-flow structures such
            as Begin/End labs and the levelled curriculum (foundations → fundamentals → administration →
            security → beyond) inform the pedagogy; all written material here is original and fresh.
          </p>
        </Card>
        <Card>
          <h2 className="font-heading text-lg font-bold">Accessibility and honesty</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
            <li>Keyboard navigation and ARIA labels throughout; skip-to-content link on every page.</li>
            <li>The 3D scene degrades to a 2D fallback on WebGL failure - never a blank page or infinite spinner.</li>
            <li>Charts marked illustrative sample data use generated numbers for teaching shape, never measurements.</li>
            <li>Everything runs locally; no accounts, no proprietary SDKs, no tracking.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
