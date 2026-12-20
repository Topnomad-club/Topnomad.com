import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryPage } from "@/components/enquiry/EnquiryPage";

export const metadata: Metadata = {
  title: "Enquire: Top Nomads",
  description: "Tell us what you're planning and we'll come back with something real.",
};

/* `useSearchParams()` inside EnquiryPage requires a Suspense boundary so
   Next doesn't de-opt the whole route to client-only rendering. */
export default function Page() {
  return (
    <Suspense fallback={null}>
      <EnquiryPage />
    </Suspense>
  );
}
