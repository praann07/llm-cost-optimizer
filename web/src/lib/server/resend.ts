import "server-only";

export class EmailDeliveryError extends Error {
  constructor() {
    super("Report email delivery failed.");
    this.name = "EmailDeliveryError";
  }
}

export async function sendReportEmail(
  input: {
    apiKey: string;
    from: string;
    to: string;
    reportUrl: string;
  },
  fetcher: typeof fetch,
): Promise<void> {
  let response: Response;
  try {
    response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${input.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: input.from,
        to: [input.to],
        subject: "Your LLM Cost Optimizer report",
        text: `Your report is ready: ${input.reportUrl}\n\nThis report link is public to anyone who has it. Do not forward it if you want to keep it private.`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new EmailDeliveryError();
  }
  if (!response.ok) {
    throw new EmailDeliveryError();
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new EmailDeliveryError();
  }
  if (
    typeof result !== "object" ||
    result === null ||
    !("id" in result) ||
    typeof result.id !== "string" ||
    result.id.length === 0
  ) {
    throw new EmailDeliveryError();
  }
}
