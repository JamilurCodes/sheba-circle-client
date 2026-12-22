import { isHttpUrl } from "@/lib/event-validation";

export const PROFILE_NAME_LIMITS = { min: 2, max: 60 } as const;

export interface ProfileDraftInput {
  name: string;
  imageUrl: string;
}

export type ProfileFieldName = "name" | "imageUrl";

export type ProfileValidationErrors = Partial<
  Record<ProfileFieldName, string>
>;

export function validateProfileName(value: string): string | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return "Display name is required.";
  }

  if (trimmed.length < PROFILE_NAME_LIMITS.min) {
    return `Display name must be at least ${PROFILE_NAME_LIMITS.min} characters.`;
  }

  if (trimmed.length > PROFILE_NAME_LIMITS.max) {
    return `Display name must be at most ${PROFILE_NAME_LIMITS.max} characters.`;
  }

  return undefined;
}

export function validateProfileImageUrl(value: string): string | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return undefined;
  }

  if (!isHttpUrl(trimmed)) {
    return "Enter a valid image URL starting with http:// or https://, or leave it blank.";
  }

  return undefined;
}

export function validateProfileDraft(
  input: ProfileDraftInput
): ProfileValidationErrors {
  const errors: ProfileValidationErrors = {};

  const nameError = validateProfileName(input.name);
  if (nameError) {
    errors.name = nameError;
  }

  const imageError = validateProfileImageUrl(input.imageUrl);
  if (imageError) {
    errors.imageUrl = imageError;
  }

  return errors;
}
