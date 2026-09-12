"use client";

import { useEffect } from "react";

import { captureMetaLeadId } from "@/lib/meta-lead";

type MetaLeadCaptureProps = {
  leadId?: string;
};

/** Cookies `leadId` (the `lead_id` query param off Meta's redirect, read server-side in
    app/page.tsx) on mount — a Server Component can't write cookies during render, only a
    Server Action/Route Handler or, as here, client-side. Renders nothing. */
export default function MetaLeadCapture({ leadId }: MetaLeadCaptureProps) {
  useEffect(() => {
    captureMetaLeadId(leadId);
  }, [leadId]);

  return null;
}
