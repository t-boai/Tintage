import ProtectedRoute from "@/app/components/auth/ProtectedRoute";

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA]">
      <ProtectedRoute>{children}</ProtectedRoute>
    </div>
  );
}
