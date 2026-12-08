/** Shared enums used by models, validation and UI (safe to import on client and server). */

export const ENQUIRY_STATUSES = ["new", "contacted", "follow-up", "converted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const BOOKING_STATUSES = ["pending", "confirmed", "rescheduled", "completed", "rejected", "no-show"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const GALLERY_CATEGORIES = ["Gym Floor", "Strength", "Cardio", "Training", "Community", "Transformations"] as const;

export const TRIAL_TIME_SLOTS = [
  "Early morning (5–8 AM)",
  "Morning (8–11 AM)",
  "Afternoon (12–4 PM)",
  "Evening (4–7 PM)",
  "Late evening (7–10 PM)",
] as const;

export const FITNESS_GOALS = [
  "Weight loss",
  "Muscle gain",
  "Strength",
  "General fitness",
  "Endurance",
  "Flexibility & mobility",
  "Sports performance",
] as const;

export const BLOG_CATEGORIES = ["Training", "Nutrition", "Recovery", "Lifestyle", "Gym News"] as const;

export const FACILITY_ICONS = [
  "Dumbbell",
  "HeartPulse",
  "Activity",
  "Timer",
  "Users",
  "UserRound",
  "Flame",
  "Trophy",
  "ShowerHead",
  "Bike",
] as const;
export type FacilityIconName = (typeof FACILITY_ICONS)[number];

export const SESSION_COOKIE = "sky_admin_session";
