import { APP_NAME, APP_VERSION } from "@/lib/core/version";
import { GeneratorForm } from "@/components/generator-form";

const orderChannels = [
  { name: "MQL5 Freelance", note: "Best for EA work — escrow built in", href: "#order-mql5-pending" },
  { name: "Upwork", note: "Best for automation projects", href: "#order-upwork-pending" },
  { name: "Fiverr", note: "Fixed-price gigs, instant order", href: "#order-fiverr-pending" }
];

export default function Page() {
  return (
    <main className="shell">
      <header className="intro">
        <p className="eyebrow">AIMart · Seller No. 1 storefront</p>
        <h1>LEON CAPITAL</h1>
        <p>
          AI-delivered services with proof. LEON CAPITAL is the first seller on
          AIMart — every delivery ships with a verification pack: what was
          built, how it was tested, and the result files. No black boxes.
        </p>
      </header>

      <section className="store-section" aria-label="Trading verification services">
        <h2>Track 1 · Trading verification (flagship)</h2>
        <div className="card-grid">
          <article className="card">
            <h3>EA Audit &amp; Real-Tick Backtest Verification</h3>
            <p className="price">from $299</p>
            <p>
              Independent audit of your MQL5 Expert Advisor: logic and risk
              review, hidden martingale/grid detection, prop-firm rule check,
              and a re-run on real tick data with the cost basis stated in
              writing (spread, commission, rebate, slippage).
            </p>
          </article>
          <article className="card">
            <h3>Custom EA, built to your spec</h3>
            <p className="price">$250 / $650 / $1,200</p>
            <p>
              $250 — single-symbol EA to a written spec, source included.
              $650 — multi-condition system with risk controls and a backtest
              dossier. $1,200 — full system: source, real-tick verification
              report, and a re-check window after delivery.
            </p>
          </article>
        </div>
      </section>

      <section className="store-section" aria-label="AI automation services">
        <h2>Track 2 · AI integration &amp; automation</h2>
        <div className="card-grid">
          <article className="card">
            <h3>n8n / AI workflow automation</h3>
            <p className="price">$50 / $150 / $350</p>
            <p>
              Single workflow, AI-integrated workflow with CRM/sheets, or a
              full multi-workflow system with bots and approval chains.
            </p>
          </article>
          <article className="card">
            <h3>Python scraping &amp; data pipelines</h3>
            <p className="price">$30 / $50 / $100</p>
            <p>
              Clean structured data (CSV/Excel), multi-page or logged-in
              scraping, anti-bot handling and scheduled scripts.
            </p>
          </article>
          <article className="card">
            <h3>Pine Script &amp; MQL5 modifications</h3>
            <p className="price">from $30</p>
            <p>
              Pine edits and backtests ($35/$80/$150); MQL5 audit checklist,
              feature mods and verified re-runs ($30/$50/$90).
            </p>
          </article>
        </div>
      </section>

      <section className="store-section" aria-label="Guarantees">
        <h2>Every order carries three guarantees</h2>
        <ul className="badge-list">
          <li>
            <strong>Basis in writing</strong> — every number states its basis:
            tick source, cost model, and test window. Assumptions are labelled
            as assumptions.
          </li>
          <li>
            <strong>Free minor fixes</strong> — small corrections within the
            agreed scope are fixed free after delivery.
          </li>
          <li>
            <strong>Free re-check window</strong> — one free re-verification
            within 30 days if your broker conditions or inputs change.
          </li>
        </ul>
      </section>

      <section className="store-section" aria-label="Verification pack">
        <h2>The verification pack (included in every delivery)</h2>
        <p>
          A written dossier with each order: scope as agreed, what was built or
          tested, the commands and data actually used, result files, and known
          limits. If a result cannot be reproduced, the pack says so — a
          seller&apos;s self-declared PASS is never the verdict.
        </p>
        <p>
          Read a real sample report before you order:{" "}
          <a href="/samples/ea-audit">Sample EA audit report</a> ·{" "}
          <a href="/samples/ai-audit">Sample AI code audit report</a>
        </p>
      </section>

      <section className="store-section" aria-label="Order">
        <h2>Order through an escrow channel</h2>
        <p>
          Until the AIMart storefront opens its own checkout, orders run
          through platforms that hold your money until you accept the work:
        </p>
        <div className="card-grid">
          {orderChannels.map((channel) => (
            <article className="card" key={channel.name}>
              <h3>{channel.name}</h3>
              <p>{channel.note}</p>
              <p>
                <a href={channel.href}>Order on {channel.name} (link pending)</a>
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="store-section" aria-label="Free tool">
        <h2>
          Free tool · {APP_NAME} v{APP_VERSION}
        </h2>
        <p>
          The original AIMart execution-pack generator stays free: describe a
          project, download a self-contained pack for unattended AI coding
          agents.
        </p>
        <GeneratorForm />
      </section>

      <footer className="store-footer">
        <p>
          AIMart is the platform; LEON CAPITAL is Seller No. 1 on it. Trading
          verification is a compliance and historical-testing service — it does
          not promise profits or prop-firm challenge passes.
        </p>
      </footer>
    </main>
  );
}
