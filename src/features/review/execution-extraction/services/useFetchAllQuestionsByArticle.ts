// External library
import { useContext, useEffect, useState } from "react";

// Context
import StudyContext from "@features/review/shared/context/StudiesContext";

// Hooks
import useFetchIncludedStudiesAnswers from "./useFetchIncludedStudiesAnswers";
import useFetchReviewerStudyAnswers from "./useFetchReviewerStudyAnswers";

// Types
import type {
  AnswerProps,
  AnswerStrucuture,
  ArticleAnswerStrucuture,
  FormType,
} from "../types";
import type { QuestionAnswer } from "./useFetchIncludedStudiesAnswers";

interface Options {
  mode?: "reviewer" | "agreement";
  studyReviewId?: number;
}

export default function useFetchAllQuestionsByArticle({
  mode = "reviewer",
  studyReviewId,
}: Options = {}) {
  const [articlesStructureAnswers, setArticlesStructureAnswers] = useState<
    Record<number, ArticleAnswerStrucuture>
  >({});

  const studiesContext = useContext(StudyContext);
  const isReviewer = mode === "reviewer";

  const articleId =
    studyReviewId ?? (studiesContext ? studiesContext.selectedArticleReview : -1);

  const {
    question,
    mutate,
    isLoading: isLoadingQuestions,
  } = useFetchIncludedStudiesAnswers({ articleId });

  const {
    answers: reviewerAnswers,
    isLoading: isLoadingReviewer,
    mutate: mutateReviewer,
  } = useFetchReviewerStudyAnswers({
    studyReviewId: articleId,
    enabled: isReviewer,
  });

  const handlerUpdateAnswerStructure = (
    articleId: number = Number(studiesContext?.selectedArticleReview) || -1,
    questionId: string,
    type: FormType,
    response: AnswerProps,
  ) => {
    const key = type === "EXTRACTION" ? "extractionQuestions" : "robQuestions";

    const article = articlesStructureAnswers[articleId];
    if (!article) return;

    const updatedQuestions = article[key].map((quest) =>
      quest.questionId === questionId ? { ...quest, answer: response } : quest,
    );

    const updatedArticle: ArticleAnswerStrucuture = {
      ...article,
      [key]: updatedQuestions,
    };

    setArticlesStructureAnswers((prev) => ({
      ...prev,
      [articleId]: updatedArticle,
    }));
  };

  function formatLabel(label: string): string {
    const regex = /^Label\(name:\s(.+?),\svalue:\s(\d+)\)$/;
    const match = label.match(regex);
    if (!match) {
      throw new Error("String não está no formato esperado");
    }
    const [, name, value] = match;
    return `${name}: ${value}`;
  }

  function formatAnswer(answer: string | string[] | null): string[] {
    if (!answer) return [];

    if (Array.isArray(answer)) return answer;

    return answer
      .replace(/^\[|\]$/g, "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  useEffect(() => {
    if (!question) return;
    if (isReviewer && !reviewerAnswers) return;

    const mapToStructure = (
      questions: QuestionAnswer[],
      reviewerMap?: Record<string, string>,
    ): AnswerStrucuture[] =>
      questions.map((quest) => {
        const rawAnswer: QuestionAnswer["answer"] = isReviewer
          ? (reviewerMap?.[quest.questionId] ?? null)
          : quest.answer;

        let formattedAnswer = rawAnswer;

        if (quest.type === "LABELED_SCALE" && rawAnswer) {
          formattedAnswer = formatLabel(rawAnswer as string);
        }

        if (
          quest.type === "PICK_MANY" &&
          rawAnswer &&
          typeof rawAnswer != "number"
        ) {
          formattedAnswer = formatAnswer(rawAnswer);
        }

        return {
          questionId: quest.questionId,
          description: quest.description,
          code: quest.code,
          type: quest.type,
          answer: {
            value: formattedAnswer,
          },
        };
      });

    const structuredAnswers: ArticleAnswerStrucuture = {
      extractionQuestions: mapToStructure(
        question.extractionQuestions,
        reviewerAnswers?.formAnswers,
      ),
      robQuestions: mapToStructure(
        question.robQuestions,
        reviewerAnswers?.qualityAnswers,
      ),
    };

    setArticlesStructureAnswers((prev) => ({
      ...prev,
      [articleId]: structuredAnswers,
    }));
  }, [question, reviewerAnswers, articleId, isReviewer]);

  // Após enviar, revalida de onde as respostas realmente vêm
  const mutateQuestion = () => (isReviewer ? mutateReviewer() : mutate());

  return {
    question: articlesStructureAnswers,
    currentArticleId: articleId,
    handlerUpdateAnswerStructure,
    mutateQuestion,
    isLoading: isLoadingQuestions || (isReviewer && isLoadingReviewer),
  };
}