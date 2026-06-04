// Business constants reused across the application
export const BUSINESS_NAME = "Hair Story";
export const BUSINESS_TAGLINE = "Modern hair, beautifully done.";
export const BUSINESS_EMAIL = "hello@hairstory.salon";
export const BUSINESS_PHONE = "(555) 240-1820";
export const BUSINESS_ADDRESS = "24 Linden Street, Portland, OR 97204";

// Opening hours (display). Live availability is always driven by the
// real-time booking calendar on the Book page.
export const BUSINESS_HOURS = [
  { day: "Monday", hours: "Closed" },
  { day: "Tuesday", hours: "9:00am – 7:00pm" },
  { day: "Wednesday", hours: "9:00am – 7:00pm" },
  { day: "Thursday", hours: "9:00am – 8:00pm" },
  { day: "Friday", hours: "9:00am – 8:00pm" },
  { day: "Saturday", hours: "9:00am – 5:00pm" },
  { day: "Sunday", hours: "Closed" },
];

// Format options
export const TIME_FORMAT = {
  hour: "numeric",
  minute: "numeric",
  hour12: true,
  timeZone: "UTC",
} as Intl.DateTimeFormatOptions;

export const BOOKINGS_APP_ID = "13d21c63-b5ec-5912-8397-c3a5ddb27a97";

// Staff resourceId -> display name (seeded via Wix Bookings).
// service.staffMemberIds holds these resourceIds.
export const STAFF: Record<string, string> = {
  "dc55be7b-f58e-44f0-a04c-1c292ebcc214": "Ava Bennett",
  "32497387-7a8f-4ead-8576-83b05e251203": "Marco Reyes",
  "8ccf7327-d774-4134-a1be-2fc3620ea41e": "Lena Park",
};

export interface SalonService {
  id: string;
  name: string;
  tagLine: string;
  description: string;
  duration: number | null;
  durationText: string;
  priceText: string;
  staffIds: string[];
}

