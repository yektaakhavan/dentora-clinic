import type { Localized, Weekday } from "./types";

/**
 * SAMPLE CLINIC DETAILS. The address and phone number are placeholders and do
 * not belong to a real practice.
 */
export const CLINIC = {
  name: "DENTORA",
  address: {
    en: "Sample address — 24 Example Avenue, Suite 3",
    fa: "آدرس نمونه — خیابان نمونه، پلاک ۲۴، واحد ۳",
  } satisfies Localized,
  phoneDisplay: "+00 (0) 000 000 0000",
  email: "hello@dentora.example",
  directions: {
    en: "Directions are not shown because this clinic is fictional. A real deployment would link to verified location details here.",
    fa: "مسیر دسترسی نمایش داده نمی‌شود، زیرا این کلینیک فرضی است. در نسخه واقعی، اطلاعات مکانی تأییدشده در این بخش قرار می‌گیرد.",
  } satisfies Localized,
  /** Front-desk hours (sample). Doctor schedules are defined per doctor. */
  hours: [
    { days: [6, 0, 1, 2, 3] as Weekday[], open: "08:30", close: "20:00" },
    { days: [4] as Weekday[], open: "08:30", close: "18:00" },
  ],
  closedDays: [5] as Weekday[],
};
