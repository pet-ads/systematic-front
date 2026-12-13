import { Box, Flex, Icon, Text, VStack } from "@chakra-ui/react";
import { LockIcon } from "@chakra-ui/icons";
import { useTranslation } from "react-i18next";

interface Props {
  extractionStatus: string;
}

export default function ExtractionDisabledMessage({ extractionStatus }: Props) {
  const { t } = useTranslation("review/execution-extraction");

  return (
    <Box px={{ base: "1rem", md: "2rem" }}>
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
        maxWidth="500px"
        mx="auto"
        mt="6rem"
      >
        <Icon as={LockIcon} w={6} h={6} color="gray.400" />
        <VStack spacing={1}>
          <Text fontSize="md" fontWeight="bold" color="gray.800">
            {t("extractionFormDisabled.title")}
          </Text>
          <Text fontSize="sm" color="gray.600">
            {t("extractionFormDisabled.text1")}{" "}
            <strong>{t(`extractionFormDisabled.${extractionStatus}`)}</strong>.{" "}
            {t("extractionFormDisabled.text2")}
          </Text>
        </VStack>
      </Flex>
    </Box>
  );
}