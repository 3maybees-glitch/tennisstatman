import {
  getCourtsidePreviewMembership,
  isCourtsidePreviewEnabled,
} from "@/lib/courtside-preview";
import { getCourtsideCustomerId } from "@/lib/courtside-session";
import {
  isComplimentaryGuidePlan,
  type GuideEditionId,
} from "@/lib/guides/catalog";
import {
  getCourtsideMembership,
  type CourtsidePlan,
} from "@/lib/stripe";

export type GuideEntitlement = {
  complimentary: boolean;
  isMember: boolean;
  plan: CourtsidePlan | null;
  customerId: string | null;
  preview: boolean;
};

const inactiveEntitlement: GuideEntitlement = {
  complimentary: false,
  isMember: false,
  plan: null,
  customerId: null,
  preview: false,
};

export async function getGuideEntitlement(
  editionId: GuideEditionId,
): Promise<GuideEntitlement> {
  if (isCourtsidePreviewEnabled()) {
    const preview = getCourtsidePreviewMembership();
    return {
      complimentary: isComplimentaryGuidePlan(editionId, preview.plan),
      isMember: preview.active,
      plan: preview.plan,
      customerId: "preview",
      preview: true,
    };
  }

  const customerId = await getCourtsideCustomerId();
  if (!customerId) {
    return inactiveEntitlement;
  }

  try {
    const membership = await getCourtsideMembership(customerId);
    return {
      complimentary:
        membership.active &&
        isComplimentaryGuidePlan(editionId, membership.plan),
      isMember: membership.active,
      plan: membership.plan,
      customerId,
      preview: false,
    };
  } catch {
    return {
      ...inactiveEntitlement,
      customerId,
    };
  }
}

export async function customerHasComplimentaryGuideAccess(
  customerId: string,
  editionId: GuideEditionId,
): Promise<boolean> {
  if (customerId === "preview" && isCourtsidePreviewEnabled()) {
    const preview = getCourtsidePreviewMembership();
    return (
      preview.active && isComplimentaryGuidePlan(editionId, preview.plan)
    );
  }

  const membership = await getCourtsideMembership(customerId);
  return (
    membership.active && isComplimentaryGuidePlan(editionId, membership.plan)
  );
}
