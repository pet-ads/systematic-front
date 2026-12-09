// External library
import { useState, useEffect, useRef, useCallback, ReactNode } from "react";
import {
  Box,
  Button,
  Divider,
  Flex,
  FormControl,
  Heading,
  Text,
  useToast,
} from "@chakra-ui/react";
import { FaPlusCircle } from "react-icons/fa";
import { BsSend } from "react-icons/bs";
import { useTranslation } from "react-i18next";

// Component
import CreateResponseComponent from "@features/review/execution-extraction/factory/CreateResponseComponents/index.tsx";

// Hooks
import { useExtractionFormSubmission } from "@features/review/execution-extraction/services/useExtractionFormSubmission.tsx";
import { useNavigation } from "@features/shared/hooks/useNavigation";

// Types
import {
  AnswerProps,
  ArticleAnswerStrucuture,
  CreateResponseProps,
  FormType,
  TypeOfQuestions,
} from "../../../types.ts";

export type RenderQuestionArgs = CreateResponseProps & { questionType: TypeOfQuestions };

interface DataExtractionFormProps {
  currentId: number;
  questions: ArticleAnswerStrucuture;
  mutateQuestion: () => void;
  handlerUpdateAnswer: (
    articleId: number | undefined,
    questionId: string,
    type: FormType,
    response: AnswerProps,
  ) => void;
  mode?: "default" | "agreement";
  onSubmitted?: () => void | Promise<unknown>;
  renderQuestion?: (args: RenderQuestionArgs) => ReactNode;
}

export default function DataExtraction({
  currentId,
  questions,
  handlerUpdateAnswer,
  mutateQuestion,
  mode,
  onSubmitted,
  renderQuestion
}: DataExtractionFormProps) {
  const reviewId = localStorage.getItem("systematicReviewId");
  const { toGo } = useNavigation();
  const { t } = useTranslation("review/execution-extraction");

  const { submitResponses } = useExtractionFormSubmission({
    responses: questions ?? {},
    onQuestionsMutated: mutateQuestion,
    mode,
    studyReviewId: currentId,
    onSubmitted,
  });

  const hasAnyQuestion = questions && questions.extractionQuestions.length > 0;

  const [initialQuestions, setInitialQuestions] = useState(questions);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const questionRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    setInitialQuestions(questions);
    setAttemptedSubmit(false);
  }, [currentId]);

  const isModified =
    JSON.stringify(initialQuestions) !== JSON.stringify(questions);

  const getInvalidQuestionIds = useCallback((): Set<string> => {
    if (!questions) return new Set();

    const invalidIds = new Set<string>();

    Object.values(questions)
      .flat()
      .forEach((q) => {
        const responseValue = q.answer?.value;
        let isValid: boolean;

        if (Array.isArray(responseValue)) {
          isValid = responseValue.length > 0;
        } else if (
          typeof responseValue === "object" &&
          responseValue !== null
        ) {
          isValid = true;
        } else {
          isValid =
            responseValue !== null &&
            responseValue !== undefined &&
            String(responseValue).trim() !== "";
        }

        if (!isValid) {
          invalidIds.add(q.questionId);
        }
      });

    return invalidIds;
  }, [questions]);

  const scrollToFirstInvalid = useCallback(
    (invalidIds: Set<string>) => {
      for (const sectionQuestions of Object.values(questions)) {
        if (!Array.isArray(sectionQuestions)) continue;
        for (const q of sectionQuestions) {
          if (invalidIds.has(q.questionId)) {
            const el = questionRefs.current.get(q.questionId);
            el?.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
        }
      }
    },
    [questions],
  );

 const toast = useToast();

 const handleFormSubmit = async () => {
   const invalidIds = getInvalidQuestionIds();

   if (invalidIds.size > 0) {
     setAttemptedSubmit(true);
     scrollToFirstInvalid(invalidIds);
     return;
   }

   if (!isModified) {
     toast({
       title: t("extractionForm.noChangesToast.title"),
       description: t("extractionForm.noChangesToast.description"),
       status: "warning",
       duration: 4000,
       isClosable: true,
       position: "top",
     });
     return;
   }

   await submitResponses();
   setInitialQuestions(questions);
   setAttemptedSubmit(false);
 };

  const invalidIds = attemptedSubmit
    ? getInvalidQuestionIds()
    : new Set<string>();

  return (
    <FormControl
      w="100%"
      height="100%"
      bg="white"
      overflowY="auto"
      p={{ base: "1rem 0", md: "2rem 0" }}
    >
      <Box>
        {Object.entries(questions).map(
          ([sectionKey, sectionQuestions], index) => {
            const typeFormKey =
              sectionKey === "extractionQuestions"
                ? "EXTRACTION"
                : "RISK_OF_BIAS";
            const formatedFormKey =
              typeFormKey === "EXTRACTION"
                ? t("extractionForm.sectionTitle")
                : t("extractionForm.riskOfBiasTitle");
            const isRiskOfBiasKey = typeFormKey === "RISK_OF_BIAS";

            if (
              !Array.isArray(sectionQuestions) ||
              sectionQuestions.length < 1
            ) {
              if (isRiskOfBiasKey) return null;
              return (
                <Box key={sectionKey}>
                  {index > 0 && <Divider />}
                  <Flex
                    flexDirection="column"
                    justifyContent="center"
                    alignItems="center"
                    textAlign="center"
                    gap="0.75rem"
                    p="2rem"
                    borderRadius="md"
                    border="1px solid"
                    borderColor="gray.200"
                    bg="gray.50"
                  >
                    <Text fontSize="md" fontWeight="bold" color="gray.800">
                      {t("extractionForm.noQuestions")}
                    </Text>

                    <Button
                      leftIcon={<FaPlusCircle />}
                      mt="1rem"
                      variant="outline"
                      colorScheme="gray"
                      onClick={() =>
                        toGo(
                          `/review/planning/protocol/selection-and-extraction/${reviewId}`,
                        )
                      }
                    >
                      {t("extractionForm.createQuestions")}
                    </Button>
                  </Flex>
                </Box>
              );
            }

            return (
              <Box key={sectionKey}>
                {index > 0 && <Divider mb="3.5rem"/>}
                <Box mb="1.5rem" px={{ base: "1rem", md: "2rem" }}>
                  <Heading
                    size="md"
                    color="black"
                    fontWeight="semibold"
                    pb="0.5rem"
                    borderBottom="2px solid"
                    borderColor="gray.200"
                  >
                    {formatedFormKey}
                  </Heading>
                </Box>
                {sectionQuestions.map((question) => {
                  const isInvalid = invalidIds.has(question.questionId);
                  const responseProps: CreateResponseProps = {
                    articleId: currentId,
                    questionId: question.questionId,
                    updateResponse: handlerUpdateAnswer,
                    typeform: typeFormKey,
                    answer: question.answer,
                    isInvalid,
                  };

                  return (
                    <Box
                      key={`${typeFormKey}-${currentId}-${question.questionId}`}
                      mb="1rem"
                      px={{ base: "1rem", md: "2rem" }}
                      ref={(el: HTMLDivElement | null) => {
                        if (el)
                          questionRefs.current.set(question.questionId, el);
                        else questionRefs.current.delete(question.questionId);
                      }}
                      borderRadius="md"
                      border={
                        isInvalid ? "1.5px solid" : "1.5px solid transparent"
                      }
                      borderColor={isInvalid ? "red.400" : "transparent"}
                      p={isInvalid ? "0.75rem" : "0"}
                      transition="border-color 0.2s"
                    >
                      {isInvalid && (
                        <Text
                          fontSize="xs"
                          color="red.500"
                          fontWeight="semibold"
                          mb="0.4rem"
                        >
                          {t("extractionForm.requiredField")}
                        </Text>
                      )}
                      {renderQuestion ? (
                        renderQuestion({ ...responseProps, questionType: question.type })
                      ) : (
                        <CreateResponseComponent {...responseProps} />
                      )}
                    </Box>
                  );
                })}
              </Box>
            );
          },
        )}
      </Box>

      {hasAnyQuestion && (
        <Flex w="100%" justifyContent="flex-end" p="1.25rem 2rem" mt="1.5rem">
          <Button
            leftIcon={<BsSend fontSize="1rem" />}
            type="button"
            onClick={handleFormSubmit}
            bg="black"
            color="white"
            _hover={{ bg: "gray.800" }}
            size="md"
            px="1.5rem"
            width="6.5rem"
          >
            {t("extractionForm.submit")}
          </Button>
        </Flex>
      )}
    </FormControl>
  );
}
