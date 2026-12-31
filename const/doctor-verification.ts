export const DOCTOR_VERIFICATION_STATUSES = [
  "unverified",
  "pending",
  "under_review",
  "documents_pending",
  "documents_incomplete",
  "documents_invalid",
  "resubmission_required",
  "approved",
  "rejected",
  "verification_expired",
  "suspended",
  "revoked",
  "verified"
] as const;

export type DoctorVerificationStatus = typeof DOCTOR_VERIFICATION_STATUSES[number];

export const STATUS_LABELS: Record<DoctorVerificationStatus, string> = {
  unverified: "Unverified",
  pending: "Pending",
  under_review: "Under Review",
  documents_pending: "Documents Pending",
  documents_incomplete: "Documents Incomplete",
  documents_invalid: "Documents Invalid",
  resubmission_required: "Resubmission Required",
  approved: "Approved",
  "verified": "Verified",
  rejected: "Rejected",
  verification_expired: "Verification Expired",
  suspended: "Suspended",
  revoked: "Revoked"
};

export const STATUS_COLORS: Record<DoctorVerificationStatus, string> = {
  unverified: "bg-gray-100 text-gray-700 border-gray-200",
  pending: "bg-blue-100 text-blue-700 border-blue-200",
  under_review: "bg-yellow-100 text-yellow-700 border-yellow-200",
  documents_pending: "bg-orange-100 text-orange-700 border-orange-200",
  documents_incomplete: "bg-orange-100 text-orange-700 border-orange-200",
  documents_invalid: "bg-red-100 text-red-700 border-red-200",
  resubmission_required: "bg-purple-100 text-purple-700 border-purple-200",
  approved: "bg-green-100 text-green-700 border-green-200",
  verified: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
  verification_expired: "bg-gray-100 text-gray-700 border-gray-200",
  suspended: "bg-red-100 text-red-700 border-red-200",
  revoked: "bg-red-200 text-red-800 border-red-300"
};
