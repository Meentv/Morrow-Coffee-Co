import emailjs from "@emailjs/browser";

import { MOCK_LATENCY_MS } from "@/lib/constants";
import { createReference, sleep } from "@/lib/utils";
import type { SubmissionResult } from "@/types/api";

export type FormKind = "order" | "kitchen" | "contact" | "newsletter" | "bean-order";

export const DEFAULT_TO_EMAIL = "alameenahmed588@gmail.com";

export type SubmitOptions = {
  signal?: AbortSignal;
  replyTo?: string;
  replyName?: string;
};

type EmailJsConfig = {
  serviceId: string;
  templateId: string;
  publicKey: string;
  toEmail: string;
};

function readConfig(): EmailJsConfig | null {
  const env = import.meta.env;
  const serviceId = (env.VITE_EMAILJS_SERVICE_ID as string | undefined)?.trim();
  const templateId = (env.VITE_EMAILJS_TEMPLATE_ID as string | undefined)?.trim();
  const publicKey = (env.VITE_EMAILJS_PUBLIC_KEY as string | undefined)?.trim();

  if (!serviceId || !templateId || !publicKey) return null;

  const toEmail = (env.VITE_CONTACT_EMAIL as string | undefined)?.trim();
  return {
    serviceId,
    templateId,
    publicKey,
    toEmail: toEmail || DEFAULT_TO_EMAIL,
  };
}

const REFERENCE_PREFIX: Record<FormKind, string> = {
  order: "MOR",
  kitchen: "KIT",
  contact: "ENQ",
  newsletter: "NEW",
  "bean-order": "BEA",
};

export const FORM_LABELS: Record<FormKind, string> = {
  order: "Café order",
  kitchen: "Kitchen enquiry",
  contact: "Website enquiry",
  newsletter: "Newsletter signup",
  "bean-order": "Bean order",
};

function toTemplateParams(
  kind: FormKind,
  payload: Record<string, unknown>,
  reference: string,
  options: SubmitOptions,
  toEmail: string,
): Record<string, string> {
  const params: Record<string, string> = {
    form_type: kind,
    form_label: FORM_LABELS[kind],
    reference,
    submitted_at: new Date().toISOString(),
    page_url: typeof window !== "undefined" ? window.location.href : "",
    reply_to: options.replyTo ?? "",
    reply_name: options.replyName ?? "",
    to_email: toEmail,
    subject: `${FORM_LABELS[kind]}${options.replyName ? `, ${options.replyName}` : ""} (${reference})`,
  };

  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null || value === "") continue;
    params[key] = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  }

  params["message"] = Object.entries(payload)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => {
      const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
      return `${key}: ${text}`;
    })
    .join("\n");

  return params;
}

async function demoSubmit(
  kind: FormKind,
  payload: Record<string, unknown>,
  options: SubmitOptions,
): Promise<SubmissionResult> {
  const isTest = import.meta.env.MODE === "test";
  const jitter = isTest
    ? 0
    : MOCK_LATENCY_MS.min + Math.random() * (MOCK_LATENCY_MS.max - MOCK_LATENCY_MS.min);
  await sleep(jitter).catch(() => undefined);

  if (options.signal?.aborted) {
    return { ok: false, error: { code: "network", message: "Submission cancelled." } };
  }

  if (import.meta.env.DEV) {
    console.info(`[form.service] demo submission (no EmailJS keys) → ${kind}`, payload);
  }

  return {
    ok: true,
    data: {
      reference: createReference(REFERENCE_PREFIX[kind]),
      submittedAt: new Date().toISOString(),
      mode: "demo",
    },
  };
}

async function liveSubmit(
  kind: FormKind,
  payload: Record<string, unknown>,
  config: EmailJsConfig,
  options: SubmitOptions,
): Promise<SubmissionResult> {
  const reference = createReference(REFERENCE_PREFIX[kind]);

  try {
    await emailjs.send(
      config.serviceId,
      config.templateId,
      toTemplateParams(kind, payload, reference, options, config.toEmail),
      { publicKey: config.publicKey },
    );

    return {
      ok: true,
      data: { reference, submittedAt: new Date().toISOString(), mode: "live" },
    };
  } catch (error) {
    const status = (error as { status?: number }).status;
    const text = (error as { text?: string }).text;

    if (import.meta.env.DEV) {
      console.error(`[form.service] EmailJS rejected ${kind}`, { status, text, error });
    }

    if (status === 429) {
      return {
        ok: false,
        error: {
          code: "server",
          message: "Too many messages just now. Please wait a moment, then try again.",
        },
      };
    }

    if (status === 400 || status === 412 || status === 422) {
      return {
        ok: false,
        error: {
          code: "unconfigured",
          message:
            "Our message service isn’t accepting this yet. Please call or email us directly.",
        },
      };
    }

    return {
      ok: false,
      error: {
        code: "network",
        message: "We couldn’t send that just now. Check your connection and try again.",
      },
    };
  }
}

export async function submitForm<T extends object>(
  kind: FormKind,
  payload: T,
  options: SubmitOptions = {},
): Promise<SubmissionResult> {
  const config = readConfig();
  const record = payload as Record<string, unknown>;

  if (!config) {
    return demoSubmit(kind, record, options);
  }

  return liveSubmit(kind, record, config, options);
}

export function isDemoMode(): boolean {
  return readConfig() === null;
}
