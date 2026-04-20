import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnyVc, LdpVc, SdJwtVc, VpSubmissionResultInt } from "../types/data-types";
import { convertToTitleCase, getDisplayValue } from "../utils/misc";

/* ─── helpers ─────────────────────────────────────────── */

const BIOMETRIC_KEYS = ["face", "portrait", "signature_usual_mark"];
const SKIP_KEYS = [
  "@context", "proof", "renderMethod", "id", "type",
  "cnf", "iss", "iat", "nbf", "exp", "jti", "sub", "_sd_alg", "_sd", "issuer", "vct",
];

function flattenObject(obj: Record<string, any>, prefix = ""): { key: string; value: any }[] {
  return Object.entries(obj).flatMap(([k, v]) => {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (SKIP_KEYS.includes(k.toLowerCase())) return [];
    if (v && typeof v === "object" && !Array.isArray(v) && !BIOMETRIC_KEYS.includes(k.toLowerCase())) {
      return flattenObject(v as Record<string, any>, fullKey);
    }
    return [{ key: fullKey, value: v }];
  });
}

function extractFieldsFromVc(vc: AnyVc | null | undefined): { key: string; value: any }[] {
  if (!vc) return [];
  // SD-JWT VC
  if ("regularClaims" in vc || "disclosedClaims" in vc) {
    const sdJwt = vc as SdJwtVc;
    const combined = { ...(sdJwt.regularClaims || {}), ...(sdJwt.disclosedClaims || {}) };
    return flattenObject(combined);
  }
  // LDP VC
  const ldp = vc as LdpVc;
  const fields = flattenObject(ldp.credentialSubject || {});
  if (ldp.issuanceDate) fields.push({ key: "issuanceDate", value: ldp.issuanceDate });
  if (ldp.expirationDate) fields.push({ key: "expirationDate", value: ldp.expirationDate });
  if (ldp.issuer) fields.push({ key: "issuer", value: ldp.issuer });
  return fields;
}

/* ─── sub-components ───────────────────────────────────── */

interface FieldProps {
  label: string;
  value: any;
}

const Field: React.FC<FieldProps> = ({ label, value }) => {
  const isBiometric = BIOMETRIC_KEYS.includes(label.split(".").pop()?.toLowerCase() ?? "");
  const displayLabel = convertToTitleCase(label.split(".").pop() ?? label);

  if (isBiometric) {
    const src = Array.isArray(value) ? value[0] : value;
    return (
      <div className="flex flex-col gap-1">
        <span className="text-xs text-gray-500">{displayLabel}</span>
        {src && (
          <img
            src={src}
            alt={displayLabel}
            className="w-16 h-16 rounded-lg object-cover border border-gray-200"
          />
        )}
      </div>
    );
  }

  let finalValue = getDisplayValue(value);
  if (typeof finalValue === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(finalValue)) {
    finalValue = finalValue.split('T')[0];
  }

  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-gray-500 uppercase tracking-wide">{displayLabel}</span>
      <span className="text-sm font-semibold text-gray-800 break-all">
        {finalValue || "—"}
      </span>
    </div>
  );
};

interface CredentialCardProps {
  title: string;
  fields: { key: string; value: any }[];
  index: number;
}

const CredentialCard: React.FC<CredentialCardProps> = ({ title, fields, index }) => (
  <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-5">
    <div className="flex items-center gap-2 mb-4">
      <div className="w-2 h-2 rounded-full bg-green-500" />
      <h3 className="font-semibold text-gray-700 text-sm tracking-wide uppercase">
        {title} {index > 0 ? `#${index + 1}` : ""}
      </h3>
    </div>
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      {fields.map(({ key, value }) => (
        <Field key={key} label={key} value={value} />
      ))}
    </div>
  </div>
);

/* ─── Main Page ─────────────────────────────────────────── */

interface LoanLocationState {
  credentialData?: AnyVc | null;
  vcStatus?: string;
  verifiedVcs?: VpSubmissionResultInt[];
}

export function LoanApplication() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state || {}) as LoanLocationState;
  const [consentGiven, setConsentGiven] = useState(false);

  const { credentialData, verifiedVcs } = state;

  console.warn("================ RAW CREDENTIAL DATA ================");
  console.warn("Raw Verified VCs:", verifiedVcs);
  console.warn("Raw Credential Data:", credentialData);
  console.warn("=====================================================");

  // --- Dynamic VP Generation Logic ---
  const rawVc = verifiedVcs && verifiedVcs.length > 0 ? verifiedVcs[0].vc : credentialData;
  const holderId = (rawVc as any)?.credentialSubject?.id || (rawVc as any)?.sub || "did:unknown";
  
  const generatedVp = {
    "@context": ["https://www.w3.org/2018/credentials/v1"],
    "type": ["VerifiablePresentation"],
    "holder": holderId,
    "verifiableCredential": [rawVc]
  };

  console.warn("================ GENERATED VP ENVELOPE ================");
  console.warn(JSON.stringify(generatedVp, null, 2));
  console.warn("=======================================================");
  console.error("No error");
  // Build credential sections
  const credentialSections: { title: string; fields: { key: string; value: any }[]; index: number }[] = [];
  if (verifiedVcs && verifiedVcs.length > 0) {
    verifiedVcs.forEach((item, idx) => {
      const fields = extractFieldsFromVc(item.vc as AnyVc);
      if (fields.length > 0) {
        credentialSections.push({ title: "Verified Credential", fields, index: idx });
      }
    });
  } else if (credentialData) {
    const fields = extractFieldsFromVc(credentialData);
    if (fields.length > 0) {
      credentialSections.push({ title: "Verified Credential", fields, index: 0 });
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      {/* Header */}
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-blue-600 text-sm font-medium hover:text-blue-800 transition-colors mb-6"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Verification
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
            <span className="text-white text-lg">🏦</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Loan Application</h1>
            <p className="text-sm text-gray-500">Applicant details from verified credentials</p>
          </div>
        </div>

        {/* Trust badge */}
        <div className="flex items-center gap-2 bg-green-100 border border-green-200 rounded-xl px-4 py-2 mb-6 mt-4 w-fit">
          <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className="text-xs font-semibold text-green-700">Identity Verified via LucidLedger</span>
        </div>

        {/* Credential Data Section */}
        {credentialSections.length > 0 ? (
          <>
            <div className="mb-4">
              <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">
                📋 Verified Credential Information
              </h2>
              {credentialSections.map((section) => (
                <CredentialCard
                  key={`${section.title}-${section.index}`}
                  title={section.title}
                  fields={section.fields}
                  index={section.index}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-5 text-sm text-yellow-800">
            No credential data available. Please complete credential verification first.
          </div>
        )}

        {/* Consent Checkbox */}
        {credentialSections.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md border border-blue-100 p-5 mb-5">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex-shrink-0">
                <input
                  id="consent-checkbox"
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 cursor-pointer mt-0.5"
                />
              </div>
              <label
                htmlFor="consent-checkbox"
                className="text-sm text-gray-700 leading-relaxed cursor-pointer select-none"
              >
                I agree to allow my digital credentials (identity, land, and financial data) to be securely accessed and shared with authorized lenders for the purpose of processing my loan application. I understand I can withdraw my consent at any time.
              </label>
            </div>
            {!consentGiven && (
              <p className="text-xs text-amber-600 mt-3 pl-7 font-medium">
                ⚠ Please provide your consent to proceed with the loan application.
              </p>
            )}
          </div>
        )}

        {/* Proceed Button */}
        {credentialSections.length > 0 && (
          <button
            disabled={!consentGiven}
            className={`w-full py-3 rounded-2xl text-sm font-semibold transition-all duration-200 shadow-md mb-6 ${consentGiven
              ? "bg-blue-600 text-white hover:bg-blue-700 active:scale-95"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
          >
            {consentGiven ? "✅ Proceed with Loan Application" : "Consent Required to Proceed"}
          </button>
        )}

        {/* Disclaimer */}
      </div>
    </div>
  );
}

export default LoanApplication;
