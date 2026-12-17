import { z } from "zod";

export const ORDER_TYPES = ["Pickup from Morrow", "Local delivery"] as const;
export const ORDER_TIMINGS = [
  "As soon as possible",
  "In 30 minutes",
  "Schedule for later",
] as const;

export type OrderType = (typeof ORDER_TYPES)[number];
export type OrderTiming = (typeof ORDER_TIMINGS)[number];

export const DELIVERY: OrderType = "Local delivery";

export const orderSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, "Enter your first name")
      .max(60, "Please keep your name under 60 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Enter an email address so we can send your confirmation")
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email address"),
    phone: z
      .string()
      .trim()
      .min(1, "Enter a phone number so we can confirm your order")
      .regex(/^\+?[\d\s().-]{7,20}$/, "Enter a valid phone number"),
    orderType: z.enum(ORDER_TYPES, { message: "Choose pickup or delivery" }),
    timing: z.enum(ORDER_TIMINGS, { message: "Choose when you would like it" }),
    address: z.string().trim().max(240, "Please keep the address under 240 characters"),
    notes: z.string().trim().max(600, "Please keep notes under 600 characters"),
  })
  .superRefine((values, ctx) => {
    if (values.orderType === DELIVERY && values.address.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["address"],
        message: "We need a delivery address for local delivery",
      });
    }
  });

export type OrderValues = z.infer<typeof orderSchema>;
