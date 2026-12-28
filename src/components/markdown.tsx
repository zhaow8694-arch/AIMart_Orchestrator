import React from "react";

// Minimal line-based markdown renderer for the sample report pages.
// Supports: headings (##, ###), tables, ordered/unordered lists,
// blockquotes, horizontal rules, paragraphs, **bold**, *italic*,
// `code` and [text](url) links. Good enough for our own reports.

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let i = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyPrefix}-${i++}`;
    if (tok.startsWith("**")) parts.push(<strong key={key}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("*")) parts.push(<em key={key}>{tok.slice(1, -1)}</em>);
    else if (tok.startsWith("`")) parts.push(<code key={key}>{tok.slice(1, -1)}</code>);
    else {
      const lm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok);
      if (lm) parts.push(<a key={key} href={lm[2]}>{lm[1]}</a>);
      else parts.push(tok);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function Markdown({ source }: { source: string }) {
  const lines = source.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;
  const nextKey = () => `b${key++}`;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") { i++; continue; }
    if (trimmed === "---") { blocks.push(<hr key={nextKey()} />); i++; continue; }

    if (trimmed.startsWith("### ")) {
      blocks.push(<h3 key={nextKey()}>{renderInline(trimmed.slice(4), nextKey())}</h3>);
      i++; continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push(<h2 key={nextKey()}>{renderInline(trimmed.slice(3), nextKey())}</h2>);
      i++; continue;
    }
    if (trimmed.startsWith("# ")) {
      blocks.push(<h2 key={nextKey()}>{renderInline(trimmed.slice(2), nextKey())}</h2>);
      i++; continue;
    }

    // Table: consecutive lines starting with |
    if (trimmed.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        rows.push(cells);
        i++;
      }
      const bodyRows = rows.filter((r) => !r.every((c) => /^-+$/.test(c.replace(/[: ]/g, "")) || c === ""));
      const [head, ...rest] = bodyRows;
      blocks.push(
        <table key={nextKey()}>
          {head && (
            <thead>
              <tr>{head.map((c, ci) => <th key={ci}>{renderInline(c, `${nextKey()}-h${ci}`)}</th>)}</tr>
            </thead>
          )}
          <tbody>
            {rest.map((r, ri) => (
              <tr key={ri}>{r.map((c, ci) => <td key={ci}>{renderInline(c, `${nextKey()}-r${ri}c${ci}`)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      );
      continue;
    }

    // Lists
    if (/^(-|\d+\.)\s+/.test(trimmed)) {
      const ordered = /^\d+\./.test(trimmed);
      const items: string[] = [];
      while (i < lines.length && /^(-|\d+\.)\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^(-|\d+\.)\s+/, ""));
        i++;
        // absorb indented continuation lines
        while (i < lines.length && lines[i].trim() !== "" && /^\s{2,}\S/.test(lines[i]) && !/^(-|\d+\.)\s+/.test(lines[i].trim())) {
          items[items.length - 1] += " " + lines[i].trim();
          i++;
        }
      }
      const Tag = ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={nextKey()}>
          {items.map((it, ii) => <li key={ii}>{renderInline(it, `${nextKey()}-li${ii}`)}</li>)}
        </Tag>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote key={nextKey()}>
          <p>{renderInline(quoteLines.join(" "), nextKey())}</p>
        </blockquote>
      );
      continue;
    }

    // Paragraph: gather until blank line or a block starter
    const paraLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("|") &&
      lines[i].trim() !== "---" &&
      !/^(-|\d+\.)\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(<p key={nextKey()}>{renderInline(paraLines.join(" "), nextKey())}</p>);
  }

  return <div className="report-body">{blocks}</div>;
}
