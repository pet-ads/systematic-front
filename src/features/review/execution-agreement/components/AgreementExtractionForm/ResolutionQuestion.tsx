import { useEffect } from "react";
import { Box, Button, Flex, Text, Tooltip } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

import CreateResponseComponent, {
  type ResolutionConstraints,
} from "@features/review/execution-extraction/factory/CreateResponseComponents";
import { useFetchQuestionById } from "@features/review/shared/hooks/useFetchQuestionById";
import { formatAnswer, formatLabel } from "@features/review/execution-extraction/utils/answerFormat";
import {
  resolveMultiple,
  resolveNumberRange,
  resolveSingleChoice,
} from "@features/review/execution-agreement/utils/resolveAnswers";
import type {
  AnswerProps,
  CreateResponseProps,
  TypeOfQuestions,
} from "@features/review/execution-extraction/types";

export interface ReviewerRaw {
  reviewerId: string;
  reviewerName: string;
  raw?: string | null;
}

interface Props extends CreateResponseProps {
  questionType: TypeOfQuestions;
  reviewerRaws: ReviewerRaw[];
}

const normalize = (value: unknown) =>
  Array.isArray(value) ? value.join("|") : String(value ?? "");

const labelValue = (raw: string): number | null => {
  const match = raw.match(/value:\s*(\d+)\)/);
  return match ? Number(match[1]) : null;
};

function display(type: TypeOfQuestions, raw: string) {
  try {
    if (type === "LABELED_SCALE") return formatLabel(raw);
    if (type === "PICK_MANY") return formatAnswer(raw).join(", ");
  } catch {
    // formato inesperado: mostra o texto cru
  }
  return raw;
}

interface ReviewerValue {
  reviewerId: string;
  reviewerName: string;
  value: string;
}

export default function ResolutionQuestion({ questionType, reviewerRaws, ...responseProps }: Props) {
    const { articleId, questionId, typeform, answer, updateResponse } = responseProps;
    const { t } = useTranslation("review/agreement");
    const definition = useFetchQuestionById({ questionId, type: typeform });

    const answers: ReviewerValue[] = reviewerRaws.flatMap((r) =>
    r.raw && r.raw.trim() !== ""
        ? [{ reviewerId: r.reviewerId, reviewerName: r.reviewerName, value: r.raw }]
        : [],
    );

    const numberRange =
    questionType === "NUMBERED_SCALE"
        ? resolveNumberRange(answers.map((a) => ({ ...a, value: Number(a.value) })))
        : null;

    const displayedAnswers =
        questionType === "NUMBERED_SCALE"
            ? [...answers].sort((a, b) => Number(a.value) - Number(b.value))
            : answers;

    const rangeLabel = (value: string) => {
        if (!numberRange || numberRange.locked) return "";
        const n = Number(value);
        if (n === numberRange.min) return t("resolution.min");
        if (n === numberRange.max) return t("resolution.max");
        return "";
    };

    let constraints: ResolutionConstraints | undefined;
    let preset: string | number | undefined;

    if (answers.length > 0) {
        if (questionType === "PICK_LIST") {
            const { candidates, locked } = resolveSingleChoice(answers);
            constraints = { options: candidates, locked };
            if (locked) preset = candidates[0];
        }

        if (questionType === "LABELED_SCALE") {
            const { candidates, locked } = resolveSingleChoice(answers);
            const values = new Set(
                candidates.map(labelValue).filter((v): v is number => v !== null),
            );
            if (values.size > 0) {
                constraints = { scaleValues: values, locked };
                if (locked) {
                    try {
                        preset = formatLabel(candidates[0]);
                    } catch {
                        /* sem preset se o formato for inesperado */
                    }
                }
        }
        }

        if (questionType === "NUMBERED_SCALE" && numberRange) {
            constraints = { min: numberRange.min, max: numberRange.max, locked: numberRange.locked };
            if (numberRange.locked) preset = String(numberRange.min);
        }
    }

  // Campos em que todos concordam: grava o valor e repõe se algo o alterar
    const hasPreset = preset !== undefined;
    const presetKey = hasPreset ? normalize(preset) : "";
    const currentKey = normalize(answer?.value);

    useEffect(() => {
        if (!hasPreset || presetKey === currentKey) return;
        updateResponse(articleId, questionId, typeform, {
            value: preset,
            type: questionType,
        } as AnswerProps);
    }, [hasPreset, presetKey, currentKey]);

    const applyMultiple = (mode: "union" | "intersection") => {
        const value = resolveMultiple(
            answers.map((a) => ({ ...a, value: formatAnswer(a.value) })),
            mode,
            (definition?.options ?? []) as string[],
        );
        updateResponse(articleId, questionId, typeform, {
            value,
            type: questionType,
        } as AnswerProps);
    };

    if (answers.length === 0) {
        return <CreateResponseComponent {...responseProps} />;
    }

    return (
        <Box>
            <Box
                mb=".75rem"
                p=".75rem 1rem"
                bg="gray.50"
                border="1px solid"
                borderColor="gray.200"
                borderRadius="md"
            >
                <Text fontSize="xs" fontWeight="semibold" color="gray.600" mb=".35rem">
                {t("resolution.reviewerAnswers", { code: definition?.code ?? "" })}
                </Text>
                {displayedAnswers.map((a) => (
                    <Text key={a.reviewerId} fontSize="sm">
                        <strong>{a.reviewerName}:</strong> {display(questionType, a.value)}
                        {rangeLabel(a.value) && (
                            <Text as="span" color="gray.500"> ({rangeLabel(a.value)})</Text>
                        )}
                    </Text>
                ))}
                {questionType === "PICK_MANY" && (
                <Flex gap=".5rem" mt=".6rem">
                    <Tooltip label={t("resolution.unionHint")} hasArrow shouldWrapChildren>
                        <Button
                            size="sm"
                            variant="outline"
                            isDisabled={!definition?.options}
                            onClick={() => applyMultiple("union")}
                        >
                            {t("resolution.union")}
                        </Button>
                    </Tooltip>
                    <Tooltip label={t("resolution.intersectionHint")} hasArrow shouldWrapChildren>
                        <Button
                            size="sm"
                            variant="outline"
                            isDisabled={!definition?.options}
                            onClick={() => applyMultiple("intersection")}
                        >
                            {t("resolution.intersection")}
                        </Button>
                    </Tooltip>
                </Flex>
                )}
            </Box>
            <CreateResponseComponent {...responseProps} constraints={constraints} />
        </Box>
    );
}