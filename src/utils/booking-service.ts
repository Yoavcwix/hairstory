import { services, availabilityCalendar } from "@wix/bookings";
import { redirects } from "@wix/redirects";
import { TIME_FORMAT, type SalonService } from "./constants";

export interface TimeSlot {
  time: string;
  display: string;
  available: boolean;
  staffName?: string;
  entity: any;
}

interface WixRedirectResponse {
  redirectSession?: {
    fullUrl?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

function formatMoney(value?: string | null, currency?: string | null): string {
  if (value == null || currency == null) return "";
  try {
    const n = Number(value);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
    }).format(n);
  } catch {
    return `${value} ${currency}`;
  }
}

function normalizeService(s: any): SalonService {
  const minutes = s.schedule?.availabilityConstraints?.sessionDurations?.[0] ?? null;
  const price = s.payment?.fixed?.price;
  const rateType = s.payment?.rateType;
  return {
    id: s._id || s.id,
    name: s.name,
    tagLine: s.tagLine || "",
    description: s.description || "",
    duration: minutes,
    durationText: minutes ? `${minutes} min` : "",
    priceText:
      rateType === "NO_FEE"
        ? "Free"
        : formatMoney(price?.value, price?.currency),
    staffIds: s.staffMemberIds || [],
  };
}

/** Fetch all bookable services, normalized for the UI. Safe to call server-side. */
export async function getSalonServices(): Promise<SalonService[]> {
  try {
    const { items } = await services.queryServices().find();
    return (items as any[]).map(normalizeService).filter((s) => s.id && s.name);
  } catch (error) {
    console.error("Error fetching services:", error);
    return [];
  }
}

/**
 * Available time slots for a service on a given day, optionally narrowed to a
 * specific staff member (by resourceId). When no staff is given ("any"), slots
 * are de-duplicated by start time.
 */
export async function getAvailableSlots(
  date: Date,
  serviceId: string,
  staffResourceId?: string | null
): Promise<TimeSlot[]> {
  try {
    if (!serviceId) return [];

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const availability = await availabilityCalendar.queryAvailability(
      {
        filter: {
          serviceId: [serviceId],
          startDate: dayStart.toISOString(),
          endDate: dayEnd.toISOString(),
        },
      },
      { timezone: "UTC" }
    );

    let entries = availability.availabilityEntries || [];
    if (staffResourceId) {
      entries = entries.filter(
        (e) => e.slot?.resource?.id === staffResourceId
      );
    }

    const seen = new Set<string>();
    const out: TimeSlot[] = [];
    for (const item of entries) {
      const start = item.slot?.startDate;
      if (!start) continue;
      // For "any" staff, collapse duplicate times across staff.
      if (!staffResourceId) {
        if (seen.has(start)) continue;
        seen.add(start);
      }
      out.push({
        time: start,
        display: Intl.DateTimeFormat("en-US", TIME_FORMAT).format(
          new Date(start)
        ),
        available: !!item.bookable,
        staffName: item.slot?.resource?.name,
        entity: item,
      });
    }
    out.sort((a, b) => a.time.localeCompare(b.time));
    return out;
  } catch (error) {
    console.error("Error fetching available slots:", error);
    return [];
  }
}

/**
 * Hand off to Wix's native Bookings checkout (hosted) so the customer enters
 * their details and completes payment through Wix's own secure flow.
 */
export async function createRedirectSession(
  slot: any,
  returnUrl: string
): Promise<string | undefined> {
  try {
    const redirect: WixRedirectResponse = await redirects.createRedirectSession({
      bookingsCheckout: {
        slotAvailability: slot,
        timezone: "UTC",
      },
      callbacks: {
        postFlowUrl: returnUrl,
      },
    });

    return redirect.redirectSession?.fullUrl;
  } catch (error) {
    console.error("Error creating redirect session:", error);
    throw error;
  }
}
