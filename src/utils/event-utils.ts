/**
 * Event-related utility functions for the booking flow.
 */
import { dispatchCustomEvent } from "./dom-utils";
import type { TimeSlot } from "./booking-service";

export const EVENT_NAMES = {
  DATE_SELECTED: "dateSelected",
  TIME_SLOT_SELECTED: "timeSlotSelected",
  SELECTION_CHANGED: "selectionChanged",
};

export interface DateSelectedEvent {
  date: Date;
}

export interface TimeSlotSelectedEvent {
  slot: TimeSlot;
}

/** The customer's current service + staff selection. */
export interface SelectionChangedEvent {
  serviceId: string | null;
  serviceName: string | null;
  staffResourceId: string | null; // null === "any"
}

export function dispatchDateSelected(date: Date): void {
  dispatchCustomEvent<DateSelectedEvent>(EVENT_NAMES.DATE_SELECTED, { date });
}

export function dispatchTimeSlotSelected(slot: TimeSlot): void {
  dispatchCustomEvent<TimeSlotSelectedEvent>(EVENT_NAMES.TIME_SLOT_SELECTED, {
    slot,
  });
}

export function dispatchSelectionChanged(detail: SelectionChangedEvent): void {
  dispatchCustomEvent<SelectionChangedEvent>(
    EVENT_NAMES.SELECTION_CHANGED,
    detail
  );
}

export function onDateSelected(callback: (date: Date) => void): () => void {
  const handler = (event: CustomEvent<DateSelectedEvent>) => {
    callback(event.detail.date);
  };
  document.addEventListener(EVENT_NAMES.DATE_SELECTED, handler as EventListener);
  return () =>
    document.removeEventListener(
      EVENT_NAMES.DATE_SELECTED,
      handler as EventListener
    );
}

export function onTimeSlotSelected(
  callback: (slot: TimeSlot) => void
): () => void {
  const handler = (event: CustomEvent<TimeSlotSelectedEvent>) => {
    callback(event.detail.slot);
  };
  document.addEventListener(
    EVENT_NAMES.TIME_SLOT_SELECTED,
    handler as EventListener
  );
  return () =>
    document.removeEventListener(
      EVENT_NAMES.TIME_SLOT_SELECTED,
      handler as EventListener
    );
}

export function onSelectionChanged(
  callback: (detail: SelectionChangedEvent) => void
): () => void {
  const handler = (event: CustomEvent<SelectionChangedEvent>) => {
    callback(event.detail);
  };
  document.addEventListener(
    EVENT_NAMES.SELECTION_CHANGED,
    handler as EventListener
  );
  return () =>
    document.removeEventListener(
      EVENT_NAMES.SELECTION_CHANGED,
      handler as EventListener
    );
}
