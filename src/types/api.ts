export type SubmissionMode = "demo" | "live";

export type SubmissionReceipt = {
  reference: string;
  submittedAt: string;
  mode: SubmissionMode;
};

export type SubmissionFailure = {
  code: "network" | "validation" | "unconfigured" | "server";
  message: string;
};

export type SubmissionResult<T = SubmissionReceipt> =
  | { ok: true; data: T }
  | { ok: false; error: SubmissionFailure };
