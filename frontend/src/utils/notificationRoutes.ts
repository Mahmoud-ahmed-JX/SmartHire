// notificationRoutes.ts
// Maps an HR notification to the in-app route it should deep-link to when clicked.
// Mirrors the candidate-side getNotifRoute logic so HR notifications behave the same.
// Returns "/hr" (the HR dashboard, which is the index route) as a safe fallback
// whenever no specific route applies or the related id is missing.

export interface HrNotificationLike {
  type?: string;
  relatedEntityId?: string | null;
}

export function getHrNotificationRoute(n: HrNotificationLike): string {
  const type = (n.type ?? "").toLowerCase();
  const id = n.relatedEntityId ?? "";

  switch (type) {
    // A candidate applied to one of the HR's campaigns.
    // RelatedEntityId carries the campaignId → open the applicants pipeline.
    case "applicationsubmitted":
      return id ? `/hr/campaigns/${id}/applicants` : "/hr/campaigns";

    // A candidate submitted an auto-graded assessment.
    // RelatedEntityId carries the campaignId → applicants pipeline.
    case "assessmentsubmitted":
      return id ? `/hr/campaigns/${id}/applicants` : "/hr/campaigns";

    // A submitted assessment has manual questions awaiting grading.
    // RelatedEntityId carries the attemptId → grading queue.
    case "manualgradingrequired":
      return id ? `/hr/grading?attemptId=${id}` : "/hr/grading";

    // An attempt in one of the HR's campaigns was flagged for review.
    // Behavioral Analytics is a flat page (no campaign route param).
    case "behavioralflagraised":
      return "/hr/behavioral-flags";

    // A campaign went live → open its details if we know which one.
    case "campaignpublished":
      return id ? `/hr/campaigns/${id}` : "/hr/campaigns";

    // No targeted destination (general announcements, candidate-only types, etc.).
    default:
      return "/hr";
  }
}
