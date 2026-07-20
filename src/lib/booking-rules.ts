export const BOOKING_RULES = {
  timezone: "Asia/Bangkok",
  activeWeekdays: [1, 2, 3, 4, 5],
  openTime: "08:30",
  closeTime: "16:00",
  slotMinutes: 30,
  minDurationMinutes: 60,
  maxDurationMinutes: 240,
  maxAdvanceDays: 7,
  weeklyLimit: 2,
} as const;
