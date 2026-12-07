import * as React from "react";
import { Check } from "lucide-react";

// config
import { CHECKOUT_STEPS } from "@/app/config/checkoutSteps.config";

export type CheckoutStep = 1 | 2 | 3;

interface OrderingProcessProps {
  currentStep: CheckoutStep;
}

export default function OrderingProcess({ currentStep }: OrderingProcessProps) {
  return (
    <nav
      aria-label="Tiến trình đặt hàng"
      className="my-3 flex items-center justify-center gap-1.5 sm:my-6 sm:gap-3"
    >
      {CHECKOUT_STEPS.map((item, index) => {
        const isCompleted = currentStep > item.step;
        const isActive = currentStep === item.step;

        return (
          <React.Fragment key={item.step}>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span
                className={`flex h-4.5 w-4.5 items-center justify-center rounded-full text-[10px] font-bold transition-colors sm:h-5 sm:w-5 sm:text-[11px] ${
                  isCompleted || isActive
                    ? "bg-(--primaryCus) text-white"
                    : "bg-neutral-200 text-neutral-600"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-2.5 w-2.5 stroke-3 sm:h-3 sm:w-3" />
                ) : (
                  item.step
                )}
              </span>

              {/* Thu nhỏ cỡ chữ 11px + whitespace-nowrap trên mobile để không bao giờ gãy dòng */}
              <span
                className={`text-[11px] font-bold whitespace-nowrap transition-colors sm:text-xs ${
                  isActive
                    ? "text-(--primaryCus)"
                    : isCompleted
                      ? "text-neutral-800"
                      : "text-neutral-400"
                }`}
              >
                {item.label}
              </span>
            </div>

            {index < CHECKOUT_STEPS.length - 1 && (
              <div
                className={`h-px w-3 shrink-0 transition-colors min-[380px]:w-5 sm:w-10 ${
                  currentStep > item.step
                    ? "bg-(--primaryCus)"
                    : "bg-neutral-200"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
