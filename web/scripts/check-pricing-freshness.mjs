import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const millisecondsPerDay = 24 * 60 * 60 * 1000;

function dateTimestamp(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return Number.NaN;
  }

  const timestamp = Date.parse(`${date}T00:00:00.000Z`);
  if (
    Number.isNaN(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !== date
  ) {
    return Number.NaN;
  }

  return timestamp;
}

export function findPriceDateIssues(
  catalog,
  today = new Date(),
  maxAgeDays = 7,
) {
  if (!Number.isInteger(maxAgeDays) || maxAgeDays < 0) {
    throw new RangeError("maxAgeDays must be a nonnegative integer.");
  }

  const todayDate =
    today instanceof Date
      ? Number.isNaN(today.getTime())
        ? null
        : today.toISOString().slice(0, 10)
      : today;
  const todayTimestamp = dateTimestamp(todayDate);
  if (Number.isNaN(todayTimestamp)) {
    throw new RangeError("today must be a valid date.");
  }

  const issues = [];

  for (const provider of catalog.providers) {
    for (const model of provider.models) {
      for (const price of model.priceTiers) {
        const checkedAtTimestamp = dateTimestamp(price.checkedAt);
        let reason;

        if (Number.isNaN(checkedAtTimestamp)) {
          reason = "invalid check date";
        } else if (checkedAtTimestamp > todayTimestamp) {
          reason = "check date is in the future";
        } else {
          const ageInDays = Math.floor(
            (todayTimestamp - checkedAtTimestamp) / millisecondsPerDay,
          );
          if (ageInDays > maxAgeDays) {
            reason = `checked ${ageInDays} days ago`;
          }
        }

        if (reason) {
          issues.push({
            providerId: provider.id,
            modelId: model.id,
            priceLabel: price.label,
            checkedAt: price.checkedAt,
            reason,
          });
        }
      }
    }
  }

  return issues;
}

function main() {
  const catalogUrl = new URL("../src/lib/catalog/catalog.json", import.meta.url);
  const catalog = JSON.parse(readFileSync(catalogUrl, "utf8"));
  const issues = findPriceDateIssues(catalog);

  if (issues.length > 0) {
    for (const issue of issues) {
      console.error(
        `${issue.providerId}/${issue.modelId} (${issue.priceLabel}): ${issue.reason}; checked ${issue.checkedAt}.`,
      );
    }
    process.exitCode = 1;
    return;
  }

  const priceCount = catalog.providers.reduce(
    (providerTotal, provider) =>
      providerTotal +
      provider.models.reduce(
        (modelTotal, model) => modelTotal + model.priceTiers.length,
        0,
      ),
    0,
  );
  console.log(
    `Pricing freshness passed: ${priceCount} price rows are no more than 7 days old.`,
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
