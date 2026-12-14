import Axios from "../../../../infrastructure/http/axiosClient";
import { useAuthStore } from "@features/auth/store/useAuthStore";
import { PageLayout } from "../components/structure/LayoutFactory";

interface SendDuplicatedStudiesProps {
  firstSelected: number | null;
  duplicatedStudies: number[];
  page: PageLayout;
}

export default function useSendDuplicatedStudies({
  firstSelected,
  duplicatedStudies,
  page,
}: SendDuplicatedStudiesProps) {
  const systematicStudyId = localStorage.getItem("systematicReviewId");
  const { user } = useAuthStore();
  const reviewerId = user?.id;

  const sendDuplicatedStudies = async () => {
    if (!systematicStudyId || !reviewerId || firstSelected === null) {
      throw new Error(
        "Missing required identifiers to mark studies as duplicated."
      );
    }

    const path = `systematic-study/${systematicStudyId}/study-review/reviewer/${reviewerId}/${firstSelected}/duplicated`;
    await Axios.patch(path, {
      duplicatedStudyIds: duplicatedStudies,
      stage: page.toUpperCase(),
    });
  };

  return {
    sendDuplicatedStudies,
  };
}
