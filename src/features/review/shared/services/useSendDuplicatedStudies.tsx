import Axios from "../../../../infrastructure/http/axiosClient";
import { useAuthStore } from "@features/auth/store/useAuthStore";
import { PageLayout } from "../components/structure/LayoutFactory";

interface SendDuplicatedStudiesProps {
  page: PageLayout;
  isAgreement?: boolean;
}

export default function useSendDuplicatedStudies({
  page,
  isAgreement = false,
}: SendDuplicatedStudiesProps) {
  const { user } = useAuthStore();
  const reviewerId = user?.id;

  const sendDuplicatedStudies = async (
    firstSelected: number | null,
    duplicatedStudies: number[],
  ) => {
    const systematicStudyId = localStorage.getItem("systematicReviewId");

    if (!systematicStudyId || !reviewerId || firstSelected === null) {
      throw new Error(
        "Missing required identifiers to mark studies as duplicated."
      );
    }

    const path = isAgreement
      ? `systematic-study/${systematicStudyId}/study-review/${firstSelected}/duplicated`
      : `systematic-study/${systematicStudyId}/study-review/reviewer/${reviewerId}/${firstSelected}/duplicated`;
    await Axios.patch(path, {
      duplicatedStudyIds: duplicatedStudies,
      stage: page.toUpperCase(),
    });
  };

  return {
    sendDuplicatedStudies,
  };
}
