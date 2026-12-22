import katex from 'katex';

/**
 * Safely renders a LaTeX expression to HTML string using KaTeX.
 */
export function renderLatex(latex: string, displayMode = false): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return latex;
  }
}

/**
 * Splits prose containing inline ($...$) or display ($$...$$) LaTeX segments
 * and returns safe HTML ready for rendering.
 */
export function renderMathProse(input: string): string {
  const escapeHtml = (text: string) =>
    text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const pattern = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  const parts = input.split(pattern);

  return parts
    .map((part) => {
      if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
        const inner = part.slice(2, -2).trim();
        return `<span class="math-display-block">${renderLatex(inner, true)}</span>`;
      }
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        const inner = part.slice(1, -1).trim();
        return renderLatex(inner, false);
      }
      return escapeHtml(part)
        .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
        .replace(/`([^`\n]+)`/g, '<code class="font-mono-math rounded bg-[var(--surface)] px-1 py-0.5 text-[0.88em]">$1</code>')
        .replace(/\n/g, '<br />');
    })
    .join('');
}
