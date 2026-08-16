const modules = [
  {
    title: "Marketplace",
    copy: "Showroom listings, influencer listings, and direct buyer workflows in one interface.",
  },
  {
    title: "Auctions",
    copy: "Auction-company-specific security pools, live bids, pre-bids, and exposure controls.",
  },
  {
    title: "Operations",
    copy: "Recovery, repair approvals, photo evidence, and logistics acceptance tracking.",
  },
  {
    title: "Admin Control",
    copy: "Super Admin manages roles, pricing, subscriptions, fees, and auction rules.",
  },
];

const roles = [
  "Super Admin",
  "Employee",
  "Seller",
  "Influencer",
  "Broker",
  "Customer",
  "Logistics Company",
  "Guest",
];

const flow = [
  "Customer registers and completes KYC if needed.",
  "Influencer or Broker owns the transaction workflow.",
  "Customer funds auction security or purchase order.",
  "Auction, recovery, repair, and logistics are tracked end to end.",
];

export default function App() {
  return (
    <main className="shell">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">UAE Auto Bazaar</span>
          <h1>Cross-border car buying, auction bidding, and logistics in one system.</h1>
          <p>
            A React and TypeScript frontend starter for your automarket platform. It is
            structured for marketplace listings, auction workflows, operator roles, and
            admin-controlled business rules.
          </p>

          <div className="cta-row">
            <a className="button primary" href="#modules">
              Explore modules
            </a>
            <a className="button secondary" href="#workflow">
              View workflow
            </a>
          </div>
        </div>

        <aside className="hero-panel">
          <div className="panel-card highlight">
            <span className="panel-label">Current build</span>
            <strong>Frontend scaffold ready</strong>
            <p>Vite + React + TypeScript with a project-specific landing page.</p>
          </div>
          <div className="panel-card">
            <span className="panel-label">Roles</span>
            <div className="chip-grid">
              {roles.map((role) => (
                <span key={role} className="chip">
                  {role}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </section>

      <section id="modules" className="grid-section">
        {modules.map((module) => (
          <article key={module.title} className="card">
            <h2>{module.title}</h2>
            <p>{module.copy}</p>
          </article>
        ))}
      </section>

      <section id="workflow" className="workflow">
        <div className="section-heading">
          <span className="eyebrow">Workflow</span>
          <h2>Built for controlled order handling</h2>
        </div>

        <ol className="timeline">
          {flow.map((item, index) => (
            <li key={item} className="timeline-item">
              <span className="step">{index + 1}</span>
              <p>{item}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
