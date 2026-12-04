// External library
import { useContext } from "react";

// Service
import Axios from "../../../../infrastructure/http/axiosClient";

// Context
import StudyContext from "@features/review/shared/context/StudiesContext";

// Types
import type { SendAnswerProps } from "../types";

interface Options {
  mode?: "default" | "agreement";
  studyReviewId?: number;
}

export function useSendBatchAnswers({ mode = "default", studyReviewId }: Options = {}) {
  const studiesContext = useContext(StudyContext);

  const sendBatchAnswers = async ({ answers }: SendAnswerProps) => {
    const targetId = studyReviewId ?? studiesContext?.selectedArticleReview;
    if (targetId === undefined || targetId === null) {
      console.warn("No study review selected, cannot send answers.");
      return;
    }
    const id = localStorage.getItem("systematicReviewId");
    const base = mode === "agreement"
      ? `systematic-study/${id}/agreement/study-review`
      : `systematic-study/${id}/study-review`;

    await Axios.patch(`${base}/${targetId}/batch-answer-question`, { answers });
  };

  return { sendBatchAnswers };
}
