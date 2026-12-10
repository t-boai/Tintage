import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import ProtectedRoute from "@/app/components/auth/ProtectedRoute";

export default function ThankYouLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA]">
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[70vh] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
            </div>
          }
        >
          <ProtectedRoute>{children}</ProtectedRoute>
        </Suspense>
      </main>
    </div>
  );
}
