import ProtectedRoute from "@/app/components/auth/ProtectedRoute";

export default function ProtectedSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
