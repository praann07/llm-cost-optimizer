"use client";

import { useEffect, useState, type FormEvent } from "react";
import { modelCatalog } from "@/lib/catalog/catalog";
import {
  qualityRequirements,
  taskTypes,
  type QualityRequirement,
  type TaskType,
} from "@/lib/domain/workload";
import {
  createBlankWorkloadLine,
  createInitialWorkloadDraft,
  decodeStoredWorkloadDraft,
  validateWorkloadDraft,
  WORKLOAD_DRAFT_STORAGE_KEY,
  type WorkloadDraft,
  type WorkloadDraftLine,
} from "@/lib/domain/workload-draft";

type StorageStatus = "loading" | "saved" | "unavailable" | "recovery";

const taskTypeLabels: Record<TaskType, string> = {
  chat: "Chat",
  classification_extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code_generation: "Code generation",
  rag_qa: "RAG / question answering",
  agentic_multi_step: "Agentic / multi-step",
};

const qualityLabels: Record<QualityRequirement, string> = {
  must_stay_frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest_that_works: "Cheapest that works",
};

function isTaskType(value: string): value is TaskType {
  return taskTypes.some((taskType) => taskType === value);
}

function isQualityRequirement(value: string): value is QualityRequirement {
  return qualityRequirements.some((requirement) => requirement === value);
}

function localSaveMessage(status: StorageStatus): string {
  switch (status) {
    case "loading":
      return "Restoring your local draft…";
    case "saved":
      return "Draft saved in this browser only. No account or network request.";
    case "recovery":
      return "A saved draft could not be read. Your current inputs are safe; editing will start a fresh local draft.";
    case "unavailable":
      return "Browser storage is unavailable. Your current inputs remain in this tab.";
  }
}

function inputId(lineId: string, field: string): string {
  return `${lineId}-${field}`;
}

export function WorkloadForm() {
  const [draft, setDraft] = useState<WorkloadDraft>(createInitialWorkloadDraft);
  const [hydrated, setHydrated] = useState(false);
  const [allowPersistence, setAllowPersistence] = useState(true);
  const [hasEdited, setHasEdited] = useState(false);
  const [storageStatus, setStorageStatus] = useState<StorageStatus>("loading");
  const [validation, setValidation] = useState<
    | { success: true; lineCount: number }
    | { success: false; errors: string[] }
    | null
  >(null);

  useEffect(() => {
    let status: StorageStatus = "saved";
    try {
      const serialized = window.localStorage.getItem(WORKLOAD_DRAFT_STORAGE_KEY);
      if (serialized !== null) {
        const restored = decodeStoredWorkloadDraft(serialized);
        if (restored.status === "valid") {
          setDraft(restored.draft);
        } else {
          status = "recovery";
          setAllowPersistence(false);
        }
      }
    } catch {
      status = "unavailable";
      setAllowPersistence(false);
    }

    setStorageStatus(status);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || (!allowPersistence && !hasEdited)) {
      return;
    }

    try {
      window.localStorage.setItem(
        WORKLOAD_DRAFT_STORAGE_KEY,
        JSON.stringify(draft),
      );
      setStorageStatus("saved");
      setAllowPersistence(true);
    } catch {
      setStorageStatus("unavailable");
    }
  }, [allowPersistence, draft, hasEdited, hydrated]);

  const updateDraft = (nextDraft: WorkloadDraft) => {
    setHasEdited(true);
    setDraft(nextDraft);
    setValidation(null);
  };

  const updateLine = (
    index: number,
    changes: Partial<WorkloadDraftLine>,
  ) => {
    updateDraft({
      ...draft,
      lines: draft.lines.map((line, lineIndex) =>
        lineIndex === index ? { ...line, ...changes } : line,
      ),
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateWorkloadDraft(draft);
    setValidation(
      result.success
        ? { success: true, lineCount: result.workload.lines.length }
        : { success: false, errors: result.errors },
    );
  };

  const addLine = () => {
    if (draft.lines.length >= 10) {
      return;
    }

    updateDraft({
      ...draft,
      lines: [
        ...draft.lines,
        createBlankWorkloadLine(window.crypto.randomUUID()),
      ],
    });
  };

  const removeLine = (index: number) => {
    if (draft.lines.length <= 1) {
      return;
    }

    updateDraft({
      ...draft,
      lines: draft.lines.filter((_, lineIndex) => lineIndex !== index),
    });
  };

  return (
    <section
      aria-labelledby="workload-title"
      className="workload-section"
      id="workload"
    >
      <div className="workload-section-heading">
        <p className="eyebrow">START WITH THE WORKLOAD</p>
        <h2 id="workload-title">Make the estimate yours.</h2>
        <p>
          Add one line for each model and task. Your draft stays in this
          browser; it is not sent to a service.
        </p>
      </div>

      <form
        aria-busy={!hydrated}
        className="workload-form"
        inert={!hydrated}
        noValidate
        onSubmit={handleSubmit}
      >
        <div className="workload-description">
          <label htmlFor="workload-description">
            Describe the workload in plain English{" "}
            <span className="optional-label">Optional draft note</span>
          </label>
          <p id="workload-description-help">
            You can enter a note while filling the manual form. Intake parsing
            is not enabled yet; this text is saved only in this browser.
          </p>
          <textarea
            id="workload-description"
            aria-describedby="workload-description-help"
            maxLength={2_000}
            onChange={(event) =>
              updateDraft({ ...draft, description: event.currentTarget.value })
            }
            placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
            rows={3}
            value={draft.description}
          />
          <span className="character-count">
            {draft.description.length} / 2,000 characters
          </span>
        </div>

        <div className="workload-lines-heading">
          <div>
            <h3>Workload lines</h3>
            <p>Use separate lines for workloads with different tasks or models.</p>
          </div>
          <button
            className="button button-secondary"
            disabled={draft.lines.length >= 10}
            onClick={addLine}
            type="button"
          >
            Add a line
          </button>
        </div>

        {draft.lines.map((line, index) => {
          const provider = modelCatalog.providers.find(
            (candidate) => candidate.id === line.providerId,
          );
          const eligibleModels =
            provider?.models.filter(
              (candidate) => candidate.qualityTier !== null,
            ) ?? [];

          return (
            <fieldset className="workload-line" key={line.id}>
              <legend>Line {index + 1}</legend>
              <div className="workload-line-actions">
                <span>MODEL AND VOLUME</span>
                <button
                  aria-label={`Remove workload line ${index + 1}`}
                  className="text-button"
                  disabled={draft.lines.length <= 1}
                  onClick={() => removeLine(index)}
                  type="button"
                >
                  Remove
                </button>
              </div>

              <div className="workload-fields">
                <div className="form-field">
                  <label htmlFor={inputId(line.id, "provider")}>Provider</label>
                  <select
                    id={inputId(line.id, "provider")}
                    onChange={(event) => {
                      const nextProvider = modelCatalog.providers.find(
                        (candidate) =>
                          candidate.id === event.currentTarget.value,
                      );
                      const firstEligibleModel = nextProvider?.models.find(
                        (candidate) => candidate.qualityTier !== null,
                      );
                      updateLine(index, {
                        providerId: event.currentTarget.value,
                        modelId: firstEligibleModel?.id ?? "",
                      });
                    }}
                    value={line.providerId}
                  >
                    {modelCatalog.providers.map((candidate) => (
                      <option key={candidate.id} value={candidate.id}>
                        {candidate.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor={inputId(line.id, "model")}>Current model</label>
                  <select
                    id={inputId(line.id, "model")}
                    onChange={(event) =>
                      updateLine(index, { modelId: event.currentTarget.value })
                    }
                    value={line.modelId}
                  >
                    {eligibleModels.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.displayName} · {model.qualityTier}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor={inputId(line.id, "requests")}>
                    Requests per month
                  </label>
                  <input
                    id={inputId(line.id, "requests")}
                    min="0"
                    onChange={(event) =>
                      updateLine(index, {
                        requestsPerMonth: event.currentTarget.value,
                      })
                    }
                    step="1"
                    type="number"
                    value={line.requestsPerMonth}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor={inputId(line.id, "input-tokens")}>
                    Average input tokens / request
                  </label>
                  <input
                    id={inputId(line.id, "input-tokens")}
                    min="0"
                    onChange={(event) =>
                      updateLine(index, {
                        inputTokensPerRequest: event.currentTarget.value,
                      })
                    }
                    step="1"
                    type="number"
                    value={line.inputTokensPerRequest}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor={inputId(line.id, "output-tokens")}>
                    Average output tokens / request
                  </label>
                  <input
                    id={inputId(line.id, "output-tokens")}
                    min="0"
                    onChange={(event) =>
                      updateLine(index, {
                        outputTokensPerRequest: event.currentTarget.value,
                      })
                    }
                    step="1"
                    type="number"
                    value={line.outputTokensPerRequest}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor={inputId(line.id, "task")}>Task type</label>
                  <select
                    id={inputId(line.id, "task")}
                    onChange={(event) => {
                      if (isTaskType(event.currentTarget.value)) {
                        updateLine(index, { taskType: event.currentTarget.value });
                      }
                    }}
                    value={line.taskType}
                  >
                    {taskTypes.map((taskType) => (
                      <option key={taskType} value={taskType}>
                        {taskTypeLabels[taskType]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor={inputId(line.id, "quality")}>
                    Quality requirement
                  </label>
                  <select
                    id={inputId(line.id, "quality")}
                    onChange={(event) => {
                      if (isQualityRequirement(event.currentTarget.value)) {
                        updateLine(index, {
                          qualityRequirement: event.currentTarget.value,
                        });
                      }
                    }}
                    value={line.qualityRequirement}
                  >
                    {qualityRequirements.map((requirement) => (
                      <option key={requirement} value={requirement}>
                        {qualityLabels[requirement]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor={inputId(line.id, "repeated-prefix")}>
                    Repeated input prefix
                  </label>
                  <div className="input-with-suffix">
                    <input
                      id={inputId(line.id, "repeated-prefix")}
                      max="100"
                      min="0"
                      onChange={(event) =>
                        updateLine(index, {
                          repeatedPrefixPercent: event.currentTarget.value,
                        })
                      }
                      step="0.1"
                      type="number"
                      value={line.repeatedPrefixPercent}
                    />
                    <span aria-hidden="true">%</span>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor={inputId(line.id, "batch-share")}>
                    Requests that can wait up to 24 hours
                  </label>
                  <div className="input-with-suffix">
                    <input
                      id={inputId(line.id, "batch-share")}
                      max="100"
                      min="0"
                      onChange={(event) =>
                        updateLine(index, {
                          batchEligiblePercent: event.currentTarget.value,
                        })
                      }
                      step="0.1"
                      type="number"
                      value={line.batchEligiblePercent}
                    />
                    <span aria-hidden="true">%</span>
                  </div>
                </div>
              </div>
            </fieldset>
          );
        })}

        {validation?.success === false && (
          <div className="validation-message validation-error" role="alert">
            <strong>Check the workload details</strong>
            <ul>
              {validation.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}
        {validation?.success === true && (
          <p className="validation-message validation-success" role="status">
            {validation.lineCount} workload line
            {validation.lineCount === 1 ? "" : "s"} passed validation. Cost
            results are the next step.
          </p>
        )}

        <div className="workload-submit-row">
          <button className="button button-primary" type="submit">
            Validate workload
          </button>
        </div>
        <p aria-live="polite" className="save-status" role="status">
          {localSaveMessage(storageStatus)}
        </p>
      </form>
    </section>
  );
}
