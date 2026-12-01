import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { constructMetadata } from "@/app/helper/metadata";
import JsonLd from "@/app/components/seo/JsonLd";
import MessagesContainer from "@/app/(main)/(pages)/messages/MessagesContainer";

export const metadata = constructMetadata({
  title: "Tin nhắn | TINTAGE",
  description: "Trao đổi trực tiếp với người bán và khách hàng tại TINTAGE.",
  noIndex: true,
});

export default function MessagesPage() {
  const messagesSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Hộp thư tin nhắn | TINTAGE",
    description: "Trao đổi trực tiếp với người bán và khách hàng tại TINTAGE.",
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/messages`,
    isPartOf: {
      "@type": "WebSite",
      name: "TINTAGE",
      url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    },
  };

  return (
    <>
      <JsonLd data={messagesSchema} />
      <Suspense
        fallback={
          <div className="flex min-h-[70vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
          </div>
        }
      >
        <MessagesContainer />
      </Suspense>
    </>
  );
}
