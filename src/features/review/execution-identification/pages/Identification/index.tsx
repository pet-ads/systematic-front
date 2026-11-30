// External library
import { Box, Button, Flex, Tooltip } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import { useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaRegEye } from "react-icons/fa6";

// Components
import DataBaseRequired from "../../../shared/components/structure/DataBaseRequired";
import DataBaseCard from "./subcomponents/cards/DatabaseCard";
import Header from "../../../../../components/structure/Header/Header";
import FlexLayout from "../../../../../components/structure/Flex/Flex";
import CardDefault from "@components/common/cards";

// Service
import useFetchDataBases from "../../../shared/services/useFetchDataBases";
import useAssignStudies from "../../services/useAssignStudies";

// Styles
import { conteiner, dataBaseconteiner, assingStudiesButton, assingStudiesButtonDisabled } from "./styles";

import useWindowWidth from "@features/shared/hooks/useWindowWidth";
import AppContext from "@features/shared/context/ApplicationContext";

export default function Identification() {
  const window = useWindowWidth();
  const context = useContext(AppContext);
  if(!context) return null;
  const { sidebarState, setSidebarState } = context;
  useEffect(() => {
    if(window < 1000 && sidebarState === "open") setSidebarState("collapsed");
  }, []);
  const { databases } = useFetchDataBases();
  const { assignStudies, isLoading, isAssignmentAvailable } = useAssignStudies();

  const { t } = useTranslation("review/execution-identification");

  const databaseListIsEmpty = databases.length == 0;

  return (
    <FlexLayout navigationType="Accordion">
      <Header text={t("header")} />
      <CardDefault
        backgroundColor="#fff"
        borderRadius="1rem"
        withShadow={false}
      >
        <Box
          sx={conteiner}
          justifyItems={"center"}
          boxSizing={"border-box"}
          alignItems={"center"}
          display={"flex"}
          flexDirection={"column"}
          px="1rem"
        >
          {databaseListIsEmpty && <DataBaseRequired />}
          <Flex
            w="95%"
            mx="auto"
            px="1rem"
            justifyContent="flex-end"
            flexShrink={0}
          >
            <Button
              as={Link}
              to="/review/execution/identification/studies"
              flexShrink={0}
              bg="#263C56"
              color="#FFFFFF"
              leftIcon={<FaRegEye />}
              _hover={{ bg: "#C9D9E5", color: "#263C56", boxShadow: "md" }}
            >
              {t("buttonForStudiesView.text")}
            </Button>
          </Flex>
          <Box sx={dataBaseconteiner}>
            {databases.map((data, index) => (
              <DataBaseCard text={data} key={index} />
            ))}
          </Box>
        </Box>
      </CardDefault>
      <Tooltip
        label={isAssignmentAvailable ? t("buttonForStudiesAssignment.tooltip.available") : t("buttonForStudiesAssignment.tooltip.unavailable")}
        placement="top-start"
        hasArrow
        p=".5rem"
        borderRadius=".25rem"
      >
        <Button
          sx={isAssignmentAvailable && !isLoading ? assingStudiesButton : assingStudiesButtonDisabled}
          isLoading={isLoading}
          isDisabled={!isAssignmentAvailable || isLoading}
          onClick={() => assignStudies()}
        >
          {t("buttonForStudiesAssignment.text")}
        </Button>
      </Tooltip>
    </FlexLayout>
  );
}
