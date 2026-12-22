export type EventType =
  | "Cleanup"
  | "Plantation"
  | "Donation"
  | "Clothes Distribution"
  | "Food Distribution"
  | "Awareness"
  | "Other";

export interface EventRecord {
  _id: string;
  title: string;
  description: string;
  eventType: EventType;
  imageUrl: string;
  location: string;
  eventDate: string;
  createdById: string;
  createdByEmail: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventDetails extends EventRecord {
  participantCount: number;
  isJoined: boolean;
}

export interface EventParticipant {
  _id: string;
  eventId: string;
  eventTitle: string;
  eventType: EventType;
  eventImageUrl: string;
  eventLocation: string;
  eventDate: string;
  userId: string;
  userName: string;
  userEmail: string;
  joinedAt: string;
}

export interface CreateEventPayload {
  title: string;
  description: string;
  eventType: EventType;
  imageUrl: string;
  location: string;
  eventDate: string;
}

export type UpdateEventPayload = Partial<CreateEventPayload>;

export interface EventListQuery {
  page?: number;
  limit?: number;
  search?: string;
  eventType?: EventType;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EventListResult {
  events: EventRecord[];
  pagination: Pagination;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
  pagination?: Pagination;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ApiFieldError[];
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
