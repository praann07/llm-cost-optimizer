import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" ||
      (url.protocol === "http:" &&
        (url.hostname === "localhost" || url.hostname === "127.0.0.1"))
    );
  } catch {
    return false;
  }
};

const rules = [
  { name: "SUPABASE_URL", required: true, isValid: isHttpUrl },
  {
    name: "SUPABASE_SERVICE_ROLE_KEY",
    required: true,
    // Printable ASCII only: a key copied from a masked dashboard field contains
    // bullet characters and would fail every Supabase request.
    isValid: (value) => /^[\x21-\x7e]{20,}$/.test(value),
  },
  {
    name: "RESEND_API_KEY",
    required: false,
    isValid: (value) => /^re_[A-Za-z0-9_-]{10,}$/.test(value),
  },
  {
    name: "RESEND_FROM_EMAIL",
    required: false,
    isValid: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  },
  { name: "APP_URL", required: false, isValid: isHttpUrl },
  {
    name: "GOOGLE_AI_STUDIO_API_KEY",
    required: false,
    // Legacy name; the value is "COHERE_KEY|NVIDIA_KEY" (either side may be empty).
    isValid: (value) => /^[^|\s]*\|[^|\s]*$/.test(value) && value !== "|",
  },
];

export function inspectEnvironment(environment) {
  return rules.map(({ name, required, isValid }) => {
    const value = environment[name]?.trim() ?? "";
    const present = value.length > 0;
    const formatRecognized = present && (!isValid || isValid(value));

    return {
      name,
      required,
      status: !present
        ? "missing"
        : formatRecognized && isValid
          ? "looks valid"
          : "present",
      ready: present ? formatRecognized : !required,
    };
  });
}

function run() {
  const envFile = resolve(process.cwd(), ".env.local");
  // Do not accept unrelated machine-level credentials for this repository.
  for (const { name } of rules) {
    delete process.env[name];
  }

  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }

  const checks = inspectEnvironment(process.env);
  for (const check of checks) {
    const optional = check.required ? "" : " (optional)";
    const formatNote =
      check.status === "present" ? " (format not recognized)" : "";
    console.log(`${check.name}: ${check.status}${formatNote}${optional}`);
  }

  const failures = checks.filter((check) => check.required && !check.ready);
  if (failures.length > 0) {
    console.error(
      `${failures.length} required variable(s) are missing or need correction. Values were not printed.`,
    );
    process.exitCode = 1;
    return;
  }

  console.log(
    "Required environment variables are present. Values were not printed.",
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  run();
}
