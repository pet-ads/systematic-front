// External libraries
import { useContext } from "react";
import useToaster from "@components/feedback/Toaster";

// Context
import StudyContext from "@features/review/shared/context/StudiesContext";

// Hooks
import { useSendBatchAnswers } from "./useSendBatchAnswers";
import { UseChangeStudyExtractionStatus } from "../../shared/services/useChangeStudyExtractionStatus";
import useFocusedArticle from "../../shared/hooks/useFocusedArticle";

// Types
import type { AnswerStrucuture, ArticleAnswerStrucuture } from "../types";

// Functions
import { parseLabel } from "../utils/answerFormat";

interface UseFormSubmissionProps {
  responses: ArticleAnswerStrucuture;
  onQuestionsMutated: () => void;
  mode?: "default" | "agreement";
  studyReviewId?: number;
  onSubmitted?: () => void | Promise<unknown>;
}

export function useExtractionFormSubmission({
  responses,
  onQuestionsMutated,
  mode = "default",
  studyReviewId,
  onSubmitted,
}: UseFormSubmissionProps) {
  const toast = useToaster();
  const studiesContext = useContext(StudyContext);
  const { articleInFocus } = useFocusedArticle({ page: "Extraction" });
  const { sendBatchAnswers } = useSendBatchAnswers({ mode, studyReviewId });

  const { extractionQuestions, robQuestions } = responses;

  const hasIncompleteAnswers = (answers: AnswerStrucuture[]): boolean =>
    answers.some(
      (answer) =>
        !answer.answer ||
        answer.answer.value === "" ||
        answer.answer.value == null
    );

  const toPayloadValue = (answer: AnswerStrucuture) => {
    const value = answer.answer.value;
    if (answer.type === "NUMBERED_SCALE") return Number(value);
    if (answer.type === "LABELED_SCALE" && typeof value === "string") {
      return parseLabel(value) ?? value;
    }
    return value;
  };

  const mapAnswersToPayload = (answers: AnswerStrucuture[]) =>
    answers.map((answer) => ({
      answer: toPayloadValue(answer),
      questionId: answer.questionId,
      type: answer.type,
    }));

  const updateStudyStatus = async () => {
    if (!articleInFocus || !studiesContext) return;
    if (articleInFocus.extractionStatus !== "UNCLASSIFIED") return;
    UseChangeStudyExtractionStatus({
      studyReviewId: [studiesContext.selectedArticleReview],
      criterias: [],
      status: "INCLUDED",
    });
  };

  const submitResponses = async () => {
    const combinedAnswers = [...extractionQuestions, ...robQuestions];

    if (hasIncompleteAnswers(combinedAnswers)) {
      toast({
        title: "Preencha todas as respostas antes de enviar.",
        status: "warning",
      });
      return;
    }

    try {
      await sendBatchAnswers({ answers: mapAnswersToPayload(combinedAnswers) });

      onQuestionsMutated();

      if (mode === "default") {
        await updateStudyStatus();
        if (studiesContext) studiesContext.reloadArticles("Extraction");
      } else {
        await onSubmitted?.();
      }

      toast({
        title: "Respostas enviadas com sucesso!",
        status: "success",
      });
    } catch (error) {
      toast({
        title: "Erro ao enviar respostas",
        description: "Tente novamente mais tarde.",
        status: "error",
      });
    }
  };

  return { submitResponses };
}
