import * as React from "react";

export const formatDate = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleDateString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export const extractErrorMessage = (
  error: unknown,
  defaultMsg: string,
): string => {
  if (typeof error === "object" && error !== null) {
    const errRecord = error as Record<string, unknown>;
    const response = errRecord.response as Record<string, unknown> | undefined;
    const data = (response?.data || errRecord.data) as
      Record<string, unknown> | undefined;
    if (typeof data?.message === "string") return data.message;
  }
  if (error instanceof Error) return error.message;
  return defaultMsg;
};

// Custom Hook Debounce dùng chung cho mọi ô Search
export function useDebounce<T>(value: T, delay = 500): T {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
