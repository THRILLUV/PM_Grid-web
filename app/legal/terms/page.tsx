"use client";

import { LegalPage } from "../../../components/LegalPage";
import { TERMS_SECTIONS } from "../../../lib/legal-messages";

export default function LegalTermsPage() {
  return (
    <LegalPage
      title="legal.terms.title"
      lead="legal.terms.lead"
      sections={TERMS_SECTIONS}
    />
  );
}
