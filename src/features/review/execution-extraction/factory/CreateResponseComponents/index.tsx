// External library
import { ReactNode } from "react";
import { Box } from "@chakra-ui/react";

// Components
import TextualResponse from "../../components/forms/DataExtraction/subcomponents/responses/Textual/index.tsx";
import DropdownList from "../../components/forms/DataExtraction/subcomponents/responses/DropdownList/index.tsx";
import LabeledList from "../../components/forms/DataExtraction/subcomponents/responses/LabeledList/index.tsx";
import NumberScale from "../../components/forms/DataExtraction/subcomponents/responses/NumberScale/index.tsx";
import MultiSelectionList from "../../components/forms/DataExtraction/subcomponents/responses/MultiSelectionList/index.tsx";

// Hooks
import { useFetchQuestionById } from "@features/review/shared/hooks/useFetchQuestionById.tsx";

// Types
import { CreateResponseProps, TypeOfQuestions } from "../../types.ts";

export interface ResolutionConstraints {
  options?: string[];
  scaleValues?: Set<number>;
  min?: number;
  max?: number
  locked?: boolean;
}

export default function CreateResponseComponent({
  articleId,
  questionId,
  typeform,
  answer,
  updateResponse,
  isInvalid = false,
  constraints,
}: CreateResponseProps & { constraints?: ResolutionConstraints }) {
  const question = useFetchQuestionById({
    questionId,
    type: typeform,
  });

  if (!question) return null;

  const questionTypesMap: Record<TypeOfQuestions, ReactNode> = {
    TEXTUAL: (
      <TextualResponse
        key={question.code}
        question={`${question.code}: ${question.description}`}
        answer={answer.value as string}
        isInvalid={isInvalid}
        onResponse={(response) =>
          updateResponse(articleId, questionId, typeform, {
            value: response,
            type: "TEXTUAL",
          })
        }
      />
    ),
    NUMBERED_SCALE: (
      <NumberScale
        key={question.code}
        question={`${question.code}: ${question.description}`}
        answer={answer.value as string}
        minValue={constraints?.min ?? question.lower}
        maxValue={constraints?.max ?? question.higher}
        isInvalid={isInvalid}
        onResponse={(response) =>
          updateResponse(articleId, questionId, typeform, {
            value: response,
            type: "NUMBERED_SCALE",
          })
        }
      />
    ),
    LABELED_SCALE: (
      <LabeledList
        key={question.code}
        question={`${question.code}: ${question.description}`}
        scales={
          constraints?.scaleValues
            ? Object.fromEntries(
                Object.entries(question.scales ?? {}).filter(([, value]) =>
                  constraints.scaleValues!.has(Number(value)),
                ),
              )
            : question.scales
        }
        answer={answer.value as { name: string; value: number }}
        isInvalid={isInvalid}
        onResponse={(response) =>
          updateResponse(articleId, questionId, typeform, {
            value: response,
            type: "LABELED_SCALE",
          })
        }
      />
    ),
    PICK_LIST: (
      <DropdownList
        key={question.code}
        question={`${question.code}: ${question.description}`}
        options={constraints?.options ?? (question.options || [])}
        answer={answer.value as string}
        isInvalid={isInvalid}
        onResponse={(response) =>
          updateResponse(articleId, questionId, typeform, {
            value: response,
            type: "PICK_LIST",
          })
        }
      />
    ),
    PICK_MANY: (
      <MultiSelectionList
        key={question.code}
        question={`${question.code}: ${question.description}`}
        options={question.options || []}
        answer={answer.value as string[]}
        isInvalid={isInvalid}
        onResponse={(response) =>
          updateResponse(articleId, questionId, typeform, {
            value: response,
            type: "PICK_MANY",
          })
        }
      />
    ),
  };

  const node = questionTypesMap[question.questionType as TypeOfQuestions];

  return constraints?.locked ? (
    <Box pointerEvents="none" opacity={0.65} aria-disabled="true">
      {node}
    </Box>
  ) : (
    node
  );
}