"use client";

import * as React from "react";
import { Clock } from "lucide-react";

interface CheckoutTimerProps {
  initialSeconds: number;
  onExpire: () => void;
}

export const CheckoutTimer = React.memo(
  ({ initialSeconds, onExpire }: CheckoutTimerProps) => {
    const [timeLeft, setTimeLeft] = React.useState(initialSeconds);

    React.useEffect(() => {
      if (timeLeft <= 0) {
        onExpire();
        return;
      }
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);

      return () => clearInterval(timer);
    }, [timeLeft, onExpire]);

    if (timeLeft <= 0) return null;

    const m = Math.floor(timeLeft / 60)
      .toString()
      .padStart(2, "0");
    const s = (timeLeft % 60).toString().padStart(2, "0");

    return (
      <div className="animate-in slide-in-from-top-4 fade-in mb-4 flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-2.5 text-xs font-medium text-blue-800 shadow-sm backdrop-blur-sm sm:mb-6 sm:justify-center sm:px-4 sm:py-3 sm:text-sm">
        <div className="flex items-center gap-2">
          <Clock
            size={16}
            className="shrink-0 animate-pulse text-blue-600 sm:h-4.5 sm:w-4.5"
          />
          <span className="leading-snug">
            Sản phẩm và ưu đãi đang được giữ an toàn cho bạn trong:
          </span>
        </div>
        <span className="shrink-0 rounded-md bg-white/80 px-2 py-0.5 font-mono text-sm font-black tracking-wider text-red-600 sm:bg-transparent sm:p-0 sm:text-base">
          {m}:{s}
        </span>
      </div>
    );
  },
);

CheckoutTimer.displayName = "CheckoutTimer";
