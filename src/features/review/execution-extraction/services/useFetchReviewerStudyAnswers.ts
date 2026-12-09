// External library
import useSWR from "swr";

// Infra
import Axios from "../../../../infrastructure/http/axiosClient";

// Store
import { useAuthStore } from "@features/auth/store/useAuthStore";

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
  const { user } = useAuthStore();
  const id = localStorage.getItem("systematicReviewId");
  const userId = user?.id;

  const path =
    enabled && id && userId && studyReviewId > 0
      ? `systematic-study/${id}/study-review/reviewer/${userId}/${studyReviewId}`
      : null;

  const { data, isLoading, mutate } = useSWR<ReviewerStudyAnswers>(
    path ? [path, "EXTRACTION"] : null,
    async () => {
      const response = await Axios.get<ReviewerStudyAnswers>(path!, {
        params: { stage: "EXTRACTION" },
      });
      return response.data;
    },
    { revalidateOnFocus: false, revalidateOnMount: true },
  );

  return { answers: data, isLoading, mutate };
}