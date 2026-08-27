"use client";

import { LegalPage } from "../../../components/LegalPage";
import { PRIVACY_SECTIONS } from "../../../lib/legal-messages";

export default function LegalPrivacyPage() {
  return (
    <LegalPage
      title="legal.privacy.title"
      lead="legal.privacy.lead"
      sections={PRIVACY_SECTIONS}
    />
  );
}
