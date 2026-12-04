import { Box, Text } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

// Components
import HeaderForm from "../DataExtraction/subcomponents/Header";
import SkeletonLoader from "@components/feedback/Skeleton";
import ArticleHeader from "@features/review/shared/components/table/header/ArticleHeader";

// Hooks
import useFetchAllQuestionsByArticle from "../../../services/useFetchAllQuestionsByArticle";

// Types
import DataExtraction from "../DataExtraction";
import { ArticlePreviewProps } from "@features/review/shared/components/common/tables/StudyData";
import ExtractionDisabledMessage from "../ExtractionDisabledMessage";

export type FormType = "EXTRACTION" | "RISK_OF_BIAS";

export default function ExtractionForm({ studyData }: ArticlePreviewProps) {
  const {
    question,
    currentArticleId,
    handlerUpdateAnswerStructure,
    mutateQuestion,
    isLoading,
  } = useFetchAllQuestionsByArticle();
  const { t } = useTranslation("review/execution-extraction");

  if (isLoading) return <SkeletonLoader height="100%" width="100%" />;

  const isAvailableForExtraction = studyData.extractionStatus === "INCLUDED";
  const hasQuestions = !!(
    question &&
    currentArticleId &&
    question[currentArticleId]
  );

  return (
    <Box w="100%" h="calc(100vh - 10rem)" bg="white">
      <ArticleHeader studyData={studyData} />
      <HeaderForm text={studyData.title} />

      <Box w="100%" mt="2rem">
        {isAvailableForExtraction ? (
          hasQuestions ? (
            <DataExtraction
              currentId={currentArticleId}
              handlerUpdateAnswer={handlerUpdateAnswerStructure}
              questions={question[currentArticleId]}
              mutateQuestion={mutateQuestion}
            />
          ) : (
            <Text textAlign="center" color="gray.500" p="2rem">
              {t("extractionForm.loading")}
            </Text>
          )
        ) : (
          <ExtractionDisabledMessage extractionStatus={studyData.extractionStatus} />
        )}
      </Box>
    </Box>
  );
}
