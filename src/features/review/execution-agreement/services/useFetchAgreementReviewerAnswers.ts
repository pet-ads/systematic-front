import useSWR from "swr";
import Axios from "../../../../infrastructure/http/axiosClient";

export interface AgreementReviewerVote {
  reviewerId: string;
  status: string;
  formAnswers: Record<string, string>;
  robAnswers: Record<string, string>;
}

interface HttpResponse {
  canSeeReviews: boolean;
  studies: { studyReviewId: number; reviews: AgreementReviewerVote[] }[];
}

export default function useFetchAgreementReviewerAnswers(studyReviewId?: number) {
  const id = localStorage.getItem("systematicReviewId");
  const path =
    id && studyReviewId
      ? `systematic-study/${id}/agreement/study-review/reviews`
      : null;

  const { data, isLoading } = useSWR<HttpResponse>(
    path ? [path, "EXTRACTION", studyReviewId] : null,
    async () => {
      const response = await Axios.get<HttpResponse>(path!, {
        params: { stage: "EXTRACTION", studyReviewIds: String(studyReviewId) },
      });
      return response.data;
    },
    { revalidateOnFocus: false },
  );

  const reviews =
    data?.studies
      .find((s) => s.studyReviewId === studyReviewId)
      ?.reviews.filter((r) => r.status.toLowerCase() === "included") ?? [];

  return { reviews, canSeeReviews: data?.canSeeReviews, isLoading };
}