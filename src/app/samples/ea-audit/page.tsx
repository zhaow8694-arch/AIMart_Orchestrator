import type { Metadata } from "next";
import { Markdown } from "@/components/markdown";
import { content } from "@/content/ea-audit";

export const metadata: Metadata = {
  title: "Sample EA Audit Report — LEON CAPITAL on AIMart",
  description:
    "A real sample audit: MT5 Expert Advisor verification on real tick data with a stated cost basis and a four-grade verdict."
};

export default function EaAuditSamplePage() {
  return (
    <main className="shell">
      <header className="intro">
        <p className="eyebrow">AIMart · LEON CAPITAL · Sample report</p>
        <h1>Sample Audit Report — MT5 Expert Advisor Verification</h1>
        <p>
          This is a real audit we ran on a real EA, published as a sample of
          the verification pack every paid audit ships with. Figures are from
          actual tests; the basis of every number is stated in the report.
        </p>
        <p>
          <a href="/">← Back to the storefront</a>
        </p>
      </header>
      <section className="store-section" aria-label="Sample EA audit report">
        <Markdown source={content} />
      </section>
    </main>
  );
}
