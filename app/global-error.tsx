"use client";

import NextError from "next/error";
import posthog from "posthog-js";
import { useEffect } from "react";

/* React catches render errors before they reach the browser's global handlers,
   so PostHog's exception autocapture never sees them. Report them here. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
