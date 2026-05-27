import type { ApplicationStatus, CampaignStatus, UserRole } from "../types";

export const ROLE_HOME: Record<UserRole, string> = {
  Candidate: "/candidate",
  HR: "/hr",
  Admin: "/admin",
};

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  Submitted:            "Submitted",
  AssessmentPending:    "Assessment Pending",
  AssessmentCompleted:  "Assessment Completed",
  Qualified:            "Qualified",
  Shortlisted:          "Shortlisted",
  Rejected:             "Rejected",
  Hired:                "Hired",
  Withdrawn:            "Withdrawn",
};

export const CAMPAIGN_STATUS_LABEL: Record<CampaignStatus, string> = {
  Draft:     "Draft",
  Published: "Published",
  Closed:    "Closed",
  Archived:  "Archived",
};

export const WORK_MODE_LABEL = {
  Onsite:  "On-site",
  Remote:  "Remote",
  Hybrid:  "Hybrid",
} as const;

export const EMPLOYMENT_TYPE_LABEL = {
  FullTime:   "Full Time",
  PartTime:   "Part Time",
  Contract:   "Contract",
  Internship: "Internship",
} as const;

export const DIFFICULTY_LABEL = {
  Easy:   "Easy",
  Medium: "Medium",
  Hard:   "Hard",
} as const;

export const PAGE_SIZE = 10;
