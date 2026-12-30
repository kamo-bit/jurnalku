"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const serverTimeZone = () => "UTC";

// Hydration starts in UTC, then follows the browser's timezone without a mismatch.
export function LocalDate({ value, short = false }: { value: Date | string; short?: boolean }) {
  const timeZone = useSyncExternalStore(subscribe, browserTimeZone, serverTimeZone);
  return new Intl.DateTimeFormat("id-ID", { dateStyle: short ? "medium" : "full", timeZone }).format(new Date(value));
}
