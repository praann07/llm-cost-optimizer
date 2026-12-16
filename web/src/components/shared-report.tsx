import Link from "next/link";
import type { PublicReport } from "@/lib/domain/public-report";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function SharedReport({ report }: { report: PublicReport }) {
  return (
    <main className="shared-report-page">
      <a className="skip-link" href="#shared-report-title">
        Skip to shared report
      </a>
      <header className="shared-report-header">
        <Link aria-label="Meterline Cost Optimizer home" href="/">
          meterline <span>LLM COST OPTIMIZER</span>
        </Link>
        <p>Shared workload estimate</p>
      </header>

      <section aria-labelledby="shared-report-title" className="shared-report">
        <div className="results-heading">
          <div>
            <p className="eyebrow">DETERMINISTIC WORKLOAD ESTIMATE</p>
            <h1 id="shared-report-title" tabIndex={-1}>
              Your cost, with the reasoning in view.
            </h1>
          </div>
          <p className="results-provenance">
            Created {new Date(report.createdAt).toLocaleDateString("en-US")} ·
            Catalog checked {report.catalogCheckedAt}
          </p>
        </div>

        <div className="results-summary">
          <article className="summary-card">
            <span>Current modeled monthly cost</span>
            <strong>{currency.format(report.totals.baselineMonthlyCost)}</strong>
          </article>
          <article className="summary-card summary-card-primary">
            <span>After modeled levers</span>
            <strong>{currency.format(report.totals.optimizedMonthlyCost)}</strong>
          </article>
          <article className="summary-card">
            <span>Potential modeled monthly savings</span>
            <strong>{currency.format(report.totals.totalModeledSavings)}</strong>
          </article>
        </div>
        <p className="annualized-note">
          Annualized modeled savings:{" "}
          <strong>
            {currency.format(report.totals.annualizedModeledSavings)}
          </strong>{" "}
          if this monthly workload stays consistent for 12 months.
        </p>

        <section aria-labelledby="shared-assumptions-title" className="assumptions-panel">
          <h2 id="shared-assumptions-title">Assumptions, not guarantees</h2>
          <ul>
            <li>
              <strong>Lever order:</strong> {report.assumptions.leverOrder.join(" → ")}.
            </li>
            <li>
              <strong>Easy-task routing:</strong>{" "}
              {report.assumptions.routingShareBasis}
            </li>
            <li>
              <strong>Separate capacity scenario:</strong> Illustrative flat{" "}
              {report.assumptions.meterlineCommittedCapacityDiscount * 100}%
              discount; not a provider quote. Estimated cost{" "}
              {currency.format(report.totals.committedCapacityMonthlyCost)}.
            </li>
          </ul>
        </section>

        <section aria-labelledby="shared-lines-title" className="results-section">
          <h2 id="shared-lines-title">Workload line details</h2>
          <div className="result-lines">
            {report.lines.map((line, index) => (
              <article className="result-line" key={`${line.taskType}-${index}`}>
                <p className="eyebrow">WORKLOAD LINE {index + 1}</p>
                <h3>{line.taskType.replaceAll("_", " ")}</h3>
                <p className="shared-model-summary">
                  Current: <strong>{line.baselineModel.displayName}</strong> ·
                  Selected after quality gating:{" "}
                  <strong>{line.selectedModel.displayName}</strong> ·{" "}
                  {line.qualityRequirement.replaceAll("_", " ")}
                </p>
                <div className="results-table-wrap">
                  <table className="results-table">
                    <caption>Monthly cost progression for line {index + 1}</caption>
                    <tbody>
                      {[
                        ["Baseline", line.stages.baseline],
                        ["After model downgrade", line.stages.afterDowngrade],
                        ["After caching", line.stages.afterCaching],
                        ["After batch", line.stages.afterBatch],
                        ["After routing", line.stages.afterRouting],
                        ["Line savings", line.savings.total],
                      ].map(([label, amount]) => (
                        <tr key={String(label)}>
                          <th scope="row">{label}</th>
                          <td>{currency.format(Number(amount))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="comparison-table-wrap" role="region" tabIndex={0} aria-label={`Top eligible model options for line ${index + 1}`}>
                  <table className="results-table comparison-table">
                    <caption>Top eligible model options for line {index + 1}</caption>
                    <thead>
                      <tr>
                        <th scope="col">Model</th>
                        <th scope="col">Quality tier</th>
                        <th scope="col">Model-only monthly cost</th>
                        <th scope="col">Evidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {line.topOptions.map((option) => (
                        <tr key={`${option.providerId}/${option.modelId}`}>
                          <th scope="row">
                            {option.displayName}
                            <span className="table-subtext">{option.providerId}</span>
                          </th>
                          <td>{option.qualityTier}</td>
                          <td>{currency.format(option.monthlyCost)}</td>
                          <td>
                            <a href={option.priceSourceUrl} rel="noreferrer" target="_blank">
                              Price source · {option.priceCheckedAt}
                            </a>
                            <a href={option.evidenceUrl} rel="noreferrer" target="_blank">
                              Tier evidence
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            ))}
          </div>
        </section>
        <p className="shared-report-footer">
          This public report contains no contact details. Build your own estimate
          at <Link href="/">Meterline Cost Optimizer</Link>.
        </p>
      </section>
    </main>
  );
}
