import type { EventType } from "@/types/event";

export const EVENT_TYPES = [
  "Cleanup",
  "Plantation",
  "Donation",
  "Clothes Distribution",
  "Food Distribution",
  "Awareness",
  "Other",
] as const satisfies readonly EventType[];

export const EVENT_FIELD_LIMITS = {
  title: { min: 5, max: 120 },
  description: { min: 20, max: 3000 },
  location: { min: 3, max: 180 },
} as const;

export const EVENT_LIST_DEFAULTS = {
  page: 1,
  limit: 12,
  maxLimit: 50,
  featuredLimit: 6,
} as const;

export const EVENT_TIME_ZONE = "Asia/Dhaka";
