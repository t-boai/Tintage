import ProtectedRoute from "@/app/components/auth/ProtectedRoute";

export default function ThankYouLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA]">
      <main className="flex-1">
        <ProtectedRoute>{children}</ProtectedRoute>
      </main>
    </div>
  );
}
