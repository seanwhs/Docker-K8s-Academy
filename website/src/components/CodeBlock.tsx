import { highlight } from "../lib/highlight.js";

export function CodeBlock({ lines, lang = "bash", caption }: { lines: string[]; lang?: string; caption?: string | null }) {
  return (
    <figure className="my-4">
      {caption && <figcaption className="mb-1 text-xs italic text-muted">{caption}</figcaption>}
      <pre className="codeblock" data-testid="code-block">
        <code dangerouslySetInnerHTML={{ __html: highlight(lines.join("\n"), lang) }} />
      </pre>
    </figure>
  );
}
