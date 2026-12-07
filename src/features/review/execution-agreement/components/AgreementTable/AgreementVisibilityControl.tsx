import { Flex, Select, Spinner, Text } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import useAgreementVisibility, {
  type AgreementVisibility,
} from "../../services/useAgreementVisibility";
import useToaster from "@components/feedback/Toaster";

interface AgreementVisibilityControlProps {
  stage: "selection" | "extraction";
}

export default function AgreementVisibilityControl({
  stage,
}: AgreementVisibilityControlProps) {
  const { t } = useTranslation("review/agreement");
  const toast = useToaster();
  const { visibility, canManage, setVisibility, isLoading } =
    useAgreementVisibility();

  if (isLoading) return <Spinner size="sm" />;
  if (!canManage || !visibility) return null;

  async function handleChange(value: AgreementVisibility) {
    try {
      await setVisibility(stage === "selection" ? "SELECTION" : "EXTRACTION", value);
      toast({
        title: t("visibility.toast.successTitle"),
        status: "success",
      });
    } catch {
      toast({
        title: t("visibility.toast.errorTitle"),
        description: t("visibility.toast.errorDesc"),
        status: "error",
      });
    }
  }

  return (
    <Flex align="center" gap=".5rem" flexShrink={0}>
      <Text
        fontSize="sm"
        fontWeight="bold"
        color="#2E4B6C"
        whiteSpace="nowrap"
      >
        {t("visibility.label")}
      </Text>
      <Select
        size="sm"
        w="18rem"
        maxW="100%"
        bg="white"
        border="1px solid"
        borderColor="gray.300"
        borderRadius="md"
        fontSize="sm"
        color="#2E4B6C"
        _focus={{ borderColor: "#2E4B6C", boxShadow: "0 0 0 1px #2E4B6C" }}
        value={visibility[stage]}
        onChange={(e) => handleChange(e.target.value as AgreementVisibility)}
      >
        <option value="ALL">{t("visibility.options.all")}</option>
        <option value="FINISHED_ONLY">{t("visibility.options.finishedOnly")}</option>
        <option value="NONE">{t("visibility.options.none")}</option>
      </Select>
    </Flex>
  );
}