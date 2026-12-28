import type { Metadata } from "next";
import { Markdown } from "@/components/markdown";
import { content } from "@/content/ai-audit";

export const metadata: Metadata = {
  title: "Sample AI Code Audit Report — LEON CAPITAL on AIMart",
  description:
    "A real sample audit: security and quality audit of AI-generated MVP code, run on our own product and published with its findings."
};

export default function AiAuditSamplePage() {
  return (
    <main className="shell">
      <header className="intro">
        <p className="eyebrow">AIMart · LEON CAPITAL · Sample report</p>
        <h1>Sample Audit Report — AI-Generated Code / MVP Security &amp; Quality Audit</h1>
        <p>
          This sample audit was run on our own product, AIMart Orchestrator,
          and published with its real findings — including the uncomfortable
          ones. It is the same checklist and report structure every paid code
          audit ships with.
        </p>
        <p>
          <a href="/">← Back to the storefront</a>
        </p>
      </header>
      <section className="store-section" aria-label="Sample AI code audit report">
        <Markdown source={content} />
      </section>
    </main>
  );
}
