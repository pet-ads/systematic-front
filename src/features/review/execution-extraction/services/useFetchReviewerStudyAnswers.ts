// External library
import useSWR from "swr";

// Infra
import Axios from "../../../../infrastructure/http/axiosClient";

export interface ReviewerStudyAnswers {
  formAnswers: Record<string, string>;
  qualityAnswers: Record<string, string>;
}

interface Props {
  studyReviewId: number;
  enabled?: boolean;
}

export default function useFetchReviewerStudyAnswers({
  studyReviewId,
  enabled = true,
}: Props) {
  const id = localStorage.getItem("systematicReviewId");

  const path =
    enabled && id && studyReviewId > 0
      ? `systematic-study/${id}/study-review/search`
      : null;

  const { data, isLoading, mutate } = useSWR<ReviewerStudyAnswers | undefined>(
    path ? [path, "EXTRACTION", studyReviewId] : null,
    async () => {
      const response = await Axios.get<{ studyReviews: ReviewerStudyAnswers[] }>(path!, {
        params: {
          id: studyReviewId,
          size: 1,
          stage: "EXTRACTION",
          selectionStatus: "INCLUDED",
        },
      });
      return response.data.studyReviews[0];
    },
    { revalidateOnFocus: false, revalidateOnMount: true },
  );

  return { answers: data, isLoading, mutate };
}