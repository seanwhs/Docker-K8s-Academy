// Tiny regex-based syntax highlighter for bash/yaml/ts snippets in the reader.
// Produces HTML-escaped spans; input is always escaped first.
function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const YAML_KEYS = /^(\s*-?\s*)([\w.\/-]+)(:)(\s|$)/;
const BASH_CMDS = /^(docker|kubectl|kind|kubeadm|helm|trivy|git|curl|npm|node|sudo|soffice|kind-of)\b/;

export function highlight(code: string, lang = "bash"): string {
  const lines = code.split("\n").map(line => {
    const esc = escapeHtml(line);
    if (lang === "yaml") {
      return esc
        .replace(/(^|\s)(#.*)$/, '$1<span class="tok-com">$2</span>')
        .replace(YAML_KEYS, '$1<span class="tok-kw">$2</span><span class="tok-kw">$3</span>$4')
        .replace(/(&quot;|&#39;|"|')(.*?)\1/g, m => `<span class="tok-str">${m}</span>`);
    }
    // bash-ish default
    return esc
      .replace(/(#.*)$/, '<span class="tok-com">$1</span>')
      .replace(/("[^"]*"|'[^']*')/g, m => `<span class="tok-str">${m}</span>`)
      .replace(BASH_CMDS, m => `<span class="tok-kw">${m}</span>`)
      .replace(/\b(\d+m?|0x[0-9a-f]+)\b/g, m => `<span class="tok-num">${m}</span>`);
  });
  return lines.join("\n");
}
