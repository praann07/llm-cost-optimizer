import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const assignmentWindowStart = "2026-12-16";
const assignmentWindowEnd = "2026-12-21";
const requiredFiles = [
  "README.md",
  "ARCHITECTURE.md",
  "BUILD_LOG.md",
  "RETRO.md",
  "TESTS.md",
  "PRICING_SOURCES.md",
  "MODEL_TIERS.md",
  "PROMPTS.md",
  "GTM.md",
  "UNIT_ECONOMICS.md",
  "CUSTOMER_CONVERSATIONS.md",
  "LANDING_COPY.md",
  "METRICS.md",
  "DEVLOG.md",
  ".env.example",
  ".github/workflows/ci.yml",
];

export function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function getDistinctCommitDays(
  commitDates,
  startDate = assignmentWindowStart,
  endDate = assignmentWindowEnd,
) {
  return [...new Set(
    commitDates.filter(
      (date) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        date >= startDate &&
        date <= endDate,
    ),
  )].sort();
}

function readDocument(root, relativePath, issues) {
  const documentPath = path.join(root, relativePath);
  if (!existsSync(documentPath)) {
    return null;
  }
  try {
    return readFileSync(documentPath, "utf8");
  } catch (error) {
    issues.push(
      `Could not read ${relativePath}: ${error instanceof Error ? error.message : String(error)}.`,
    );
    return null;
  }
}

function sectionBody(text, headingPattern) {
  const headings = [...text.matchAll(/^## .+$/gm)];
  const headingIndex = headings.findIndex((heading) =>
    headingPattern.test(heading[0]),
  );
  if (headingIndex < 0) {
    return null;
  }
  const start = headings[headingIndex].index + headings[headingIndex][0].length;
  const end = headings[headingIndex + 1]?.index ?? text.length;
  return text.slice(start, end).trim();
}

function checkWordRange(name, text, minimum, maximum, issues) {
  const words = countWords(text);
  if (words < minimum || words > maximum) {
    issues.push(
      `${name} must be ${minimum}-${maximum} words; found ${words}.`,
    );
  }
}

function checkConversationEntries(text, issues) {
  const headings = [...text.matchAll(/^## Conversation (\d+)[^\n]*\n/gm)];
  if (headings.length !== 3) {
    issues.push(`CUSTOMER_CONVERSATIONS.md must contain 3 entries; found ${headings.length}.`);
    return;
  }

  headings.forEach((heading, index) => {
    const end = headings[index + 1]?.index ?? text.length;
    const entry = text.slice(heading.index, end);
    const number = heading[1];
    if (/Pending real interview|Add only a real/i.test(entry)) {
      issues.push(`Customer conversation ${number} is still pending real interview notes.`);
      return;
    }

    checkWordRange(`Customer conversation ${number}`, entry, 150, 300, issues);
    const quoteSection = entry.match(
      /- Direct quotes[\s\S]*?(?=\n- Most surprising thing said:)/,
    )?.[0] ?? "";
    const quotes = [...quoteSection.matchAll(/^\s*\d+\.\s*["“].+["”]\s*$/gm)];
    if (quotes.length < 3) {
      issues.push(`Customer conversation ${number} needs 3 or more verbatim quotes.`);
    }
  });
}

function checkBuildLog(text, issues) {
  for (let day = 1; day <= 6; day += 1) {
    const body = sectionBody(text, new RegExp(`^## Day ${day} —`));
    if (body === null) {
      issues.push(`BUILD_LOG.md is missing Day ${day}.`);
      continue;
    }
    if (!/^\*\*Hours worked:\*\* \d+(?:\.\d+)?\s*$/m.test(body)) {
      issues.push(`BUILD_LOG.md Day ${day} needs candidate-confirmed hours.`);
    }
    if (/\[(?:Record|Candidate confirmation|required|Record an observed lesson)/i.test(body)) {
      issues.push(`BUILD_LOG.md Day ${day} still contains a placeholder.`);
    }
  }
}

function checkRetrospective(text, issues) {
  for (let question = 1; question <= 4; question += 1) {
    const body = sectionBody(text, new RegExp(`^## ${question}\\.`));
    if (body === null) {
      issues.push(`RETRO.md is missing answer ${question}.`);
      continue;
    }
    checkWordRange(`RETRO.md answer ${question}`, body, 150, 400, issues);
  }
  if (/\[Candidate rating\]|\[Candidate's own reason\]/.test(text)) {
    issues.push("RETRO.md still needs the candidate's five self-ratings and reasons.");
  }
}

function checkLandingCopy(text, issues) {
  const headline = text.match(/^\*\*Headline(?: \(\d+ words?\))?:\*\*\s*(.+)$/m)?.[1];
  const subheadline = text.match(/^\*\*Subheadline(?: \(\d+ words?\))?:\*\*\s*(.+)$/m)?.[1];
  if (!headline || countWords(headline) > 10) {
    issues.push("LANDING_COPY.md needs a hero headline of 10 words or fewer.");
  }
  if (!subheadline || countWords(subheadline) > 25) {
    issues.push("LANDING_COPY.md needs a subheadline of 25 words or fewer.");
  }
}

export function findSubmissionIssues(root, commitDates) {
  const issues = [];
  for (const relativePath of requiredFiles) {
    if (!existsSync(path.join(root, relativePath))) {
      issues.push(`Missing required file: ${relativePath}.`);
    }
  }

  const wordLimits = [
    ["GTM.md", 300, 700],
    ["UNIT_ECONOMICS.md", 300, 700],
    ["METRICS.md", 200, 500],
  ];
  for (const [relativePath, minimum, maximum] of wordLimits) {
    const text = readDocument(root, relativePath, issues);
    if (text !== null) {
      checkWordRange(relativePath, text, minimum, maximum, issues);
    }
  }

  const landingCopy = readDocument(root, "LANDING_COPY.md", issues);
  if (landingCopy !== null) {
    checkLandingCopy(landingCopy, issues);
  }

  const readme = readDocument(root, "README.md", issues);
  if (readme !== null) {
    const imagePaths = [...readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)]
      .map((match) => match[1])
      .filter((imagePath) => /\.(?:png|jpe?g|webp)$/i.test(imagePath));
    const existingImages = imagePaths.filter((imagePath) =>
      existsSync(path.join(root, imagePath)),
    );
    if (existingImages.length < 3) {
      issues.push(`README.md needs 3 existing screenshot files; found ${existingImages.length}.`);
    }
    if (!readme.includes("Demo video link:")) {
      issues.push("README.md needs a demo-video link slot.");
    }
  }

  const conversations = readDocument(
    root,
    "CUSTOMER_CONVERSATIONS.md",
    issues,
  );
  if (conversations !== null) {
    checkConversationEntries(conversations, issues);
  }

  const retrospective = readDocument(root, "RETRO.md", issues);
  if (retrospective !== null) {
    checkRetrospective(retrospective, issues);
  }

  const buildLog = readDocument(root, "BUILD_LOG.md", issues);
  if (buildLog !== null) {
    checkBuildLog(buildLog, issues);
  }

  const distinctDays = getDistinctCommitDays(commitDates);
  if (distinctDays.length < 5) {
    issues.push(
      `Need commits on 5 distinct days from ${assignmentWindowStart} through ${assignmentWindowEnd}; found ${distinctDays.length}.`,
    );
  }

  return issues;
}

function main() {
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const commitDates = execFileSync("git", ["log", "--format=%cs", "-n", "500"], {
    cwd: root,
    encoding: "utf8",
  })
    .split(/\r?\n/)
    .filter(Boolean);
  const issues = findSubmissionIssues(root, commitDates);

  if (issues.length > 0) {
    console.error(`Submission check found ${issues.length} issue(s):`);
    for (const issue of issues) {
      console.error(`- ${issue}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log("Submission files, content checks, and commit-day checks passed.");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
