import { Box, Button, Flex, Text, Tooltip } from "@chakra-ui/react";
import { BsTable } from "react-icons/bs";
import { useTranslation } from "react-i18next";

import SkeletonLoader from "@components/feedback/Skeleton";
import HeaderForm from "@features/review/execution-extraction/components/forms/DataExtraction/subcomponents/Header";
import DataExtraction from "@features/review/execution-extraction/components/forms/DataExtraction";
import useFetchAllQuestionsByArticle from "@features/review/execution-extraction/services/useFetchAllQuestionsByArticle";
import type { AgreementStudy } from "@features/review/execution-agreement/components/AgreementTable";
import ExtractionDisabledMessage from "@features/review/execution-extraction/components/forms/ExtractionDisabledMessage";

interface Props {
    study?: AgreementStudy;
    canJudge: boolean;
    onSubmitted: () => void | Promise<unknown>;
    onBackToTable: () => void;
}

function TitleBar({ title, onBackToTable }: { title: string; onBackToTable: () => void }) {
    const { t } = useTranslation("review/execution-selection");

    return (
        <Flex alignItems="center" justifyContent="space-between" gap="1rem" pl="2.5rem" pt="1rem" pr="1rem">
            <Flex
                flex="1"
                minW="0"
                alignItems="center"
                transform="translateY(-16px)"
                sx={{ "& > *": { margin: 0, marginTop: 0, marginBottom: 0 } }}
            >
                <HeaderForm text={title} />
            </Flex>

            <Tooltip
                label={t("buttonsForSelection.tooltips.changeToTable")}
                placement="top"
                hasArrow
                p=".5rem"
                borderRadius=".25rem"
            >
                <Button
                    color="black"
                    bg="white"
                    p="1rem"
                    onClick={onBackToTable}
                    flexShrink={0}
                >
                    <BsTable color="black" size="1.5rem" />
                </Button>
            </Tooltip>
        </Flex>
    );
}

export default function AgreementExtractionForm({ study, canJudge, onSubmitted, onBackToTable }: Props) {
    const { t } = useTranslation("review/agreement");
    const { question, currentArticleId, handlerUpdateAnswerStructure, mutateQuestion, isLoading } =
        useFetchAllQuestionsByArticle({ mode: "agreement", studyReviewId: study?.id });

    if (!study) return <Message text={t("extraction.selectStudy")} />;
    if (!canJudge) return <Message text={t("extraction.onlyOwner")} />;
    if (study.finalStatus !== "included") {
        return (
            <Box w="100%" h="100%" bg="white" overflowY="auto" borderRadius="1rem">
                <TitleBar title={study.title} onBackToTable={onBackToTable} />
                <ExtractionDisabledMessage extractionStatus={study.finalStatus.toUpperCase()} />
            </Box>
        );
    }
    if (isLoading) return <SkeletonLoader height="100%" width="100%" />;

    const questions = question[currentArticleId];
    if (!questions) return <Message text={t("extraction.loading")} />;

    return (
        <Box w="100%" h="100%" bg="white" overflowY="auto" borderRadius="1rem">
            <TitleBar title={study.title} onBackToTable={onBackToTable} />
            <DataExtraction
                mode="agreement"
                currentId={currentArticleId}
                questions={questions}
                handlerUpdateAnswer={handlerUpdateAnswerStructure}
                mutateQuestion={mutateQuestion}
                onSubmitted={onSubmitted}
            />
        </Box>
    );
}

const Message = ({ text }: { text: string }) => (
    <Box h="100%" display="flex" alignItems="center" justifyContent="center" p="2rem" bg="white" borderRadius="1rem">
        <Text color="gray.500" textAlign="center">{text}</Text>
    </Box>
);