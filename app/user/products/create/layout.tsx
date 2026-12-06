import ProtectedRoute from "@/app/components/auth/ProtectedRoute";

export default function SellerCreateProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute requireSeller>{children}</ProtectedRoute>;
}
