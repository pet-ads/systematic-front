import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Alert, AlertIcon, Box, Button, Flex, Spinner } from "@chakra-ui/react";

import Header from "@components/structure/Header/Header";
import FlexLayout from "@components/structure/Flex/Flex";
import ArticlesTable from "@features/review/shared/components/common/tables/ArticlesTable";
import ColumnVisibilityMenu from "@features/review/shared/components/common/menu/ColumnVisibilityMenu";
import useVisibiltyColumns from "@features/review/shared/hooks/useVisibilityColumns";
import useGetAllReviewArticles from "@features/review/shared/services/useGetAllReviewArticles";
import usePaginationState from "@features/shared/hooks/usePaginationState";
import AppContext from "@features/shared/context/ApplicationContext";
import type ArticleInterface from "@features/review/shared/types/ArticleInterface";
import type { StudyInterface } from "@features/review/shared/types/IStudy";
import useWindowWidth from "@features/shared/hooks/useWindowWidth";

type ReviewStudy = ArticleInterface | StudyInterface;

const toArticle = (study: ReviewStudy): ArticleInterface => {
  if ("studyReviewId" in study) return study;

  return {
    studyReviewId: study.studyId,
    systematicStudyId: String(study.systematicStudyId),
    title: study.title,
    authors: study.authors,
    venue: study.venue,
    year: String(study.year),
    selection: "",
    extraction: "",
    readingPriority: study.readingPriority,
    selectionStatus: study.selectionStatus,
    extractionStatus: study.extractionStatus,
    score: 0,
    searchSources: [],
    selectionCriteria: study.selectionCriteria,
    extractionCriteria: study.extractionCriteria,
  };
};

export default function IdentificationStudies() {
  const windowWidth = useWindowWidth();
  const appContext = useContext(AppContext);
  const { t } = useTranslation("review/execution-identification");
  const { articles, isLoading, error } = useGetAllReviewArticles();
  const { columnsVisible, toggleColumnVisibility } = useVisibiltyColumns({
    page: "Identification",
  });
  const [sortConfig, setSortConfig] = useState<{
    key: keyof ArticleInterface;
    direction: "asc" | "desc";
  } | null>(null);
  const [pageSize, setPageSize] = useState(20);

  const normalizedArticles = useMemo(() => articles.map(toArticle), [articles]);
  const totalPages = Math.max(1, Math.ceil(normalizedArticles.length / pageSize));
  const pagination = usePaginationState({
    totalPages,
    initialSize: 20,
    setSize: setPageSize,
  });

  useEffect(() => {
    if (!appContext) return;
    if (windowWidth < 1000 && appContext.sidebarState === "open") {
      appContext.setSidebarState("collapsed");
    }
  }, [windowWidth, appContext]);

  const sortedArticles = useMemo(() => {
    if (!sortConfig) return normalizedArticles;

    const { key, direction } = sortConfig;
    return [...normalizedArticles].sort((left, right) => {
      const leftValue = left[key];
      const rightValue = right[key];
      const comparison =
        typeof leftValue === "number" && typeof rightValue === "number"
          ? leftValue - rightValue
          : String(leftValue ?? "").localeCompare(String(rightValue ?? ""), undefined, {
              numeric: true,
              sensitivity: "base",
            });

      return direction === "asc" ? comparison : -comparison;
    });
  }, [normalizedArticles, sortConfig]);

  const handleHeaderClick = (key: keyof ArticleInterface) => {
    setSortConfig((previous) => ({
      key,
      direction:
        previous?.key === key && previous.direction === "asc" ? "desc" : "asc",
    }));
    pagination.setCurrentPage(1);
  };

  const firstItemIndex = (pagination.currentPage - 1) * pagination.itensPerPage;
  const visibleArticles = sortedArticles.slice(
    firstItemIndex,
    firstItemIndex + pagination.itensPerPage
  );

  if (!appContext) return null;

  return (
    <FlexLayout navigationType="Accordion">
      <Header text={t("allStudies.header")} />
      <Box w="100%" px="1rem" py=".75rem" h="fit-content">
        <Flex
          w="100%"
          h="2.5rem"
          justifyContent="space-between"
          alignItems="center"
          mb="1rem"
        >
          <Button
            as={Link}
            to="/review/execution/identification"
            backgroundColor="#263C56"
            color="#EBF0F3"
            boxShadow="sm"
            _hover={{ bg: "#2A4A6D", boxShadow: "md" }}
          >
            {t("allStudies.back")}
          </Button>
          <ColumnVisibilityMenu
            columnsVisible={columnsVisible}
            toggleColumnVisibility={toggleColumnVisibility}
          />
        </Flex>
      </Box>
      <Box w="calc(100% - 1.5rem)" h="calc(100% - 6rem)" m="0 auto">
        {error && (
          <Alert status="error" mb="1rem" borderRadius="md">
            <AlertIcon />
            {t("allStudies.loadError")}
          </Alert>
        )}
        {isLoading ? (
          <Flex justifyContent="center" alignItems="center" h="100%">
            <Spinner />
          </Flex>
        ) : (
          <ArticlesTable
            articles={visibleArticles}
            columnsVisible={columnsVisible}
            sortConfig={sortConfig}
            handleHeaderClick={handleHeaderClick}
            pagination={{
              currentPage: pagination.currentPage,
              itensPerPage: pagination.itensPerPage,
              quantityOfPages: pagination.quantityOfPages,
              totalElements: normalizedArticles.length,
              handleNextPage: pagination.handleNextPage,
              handlePrevPage: pagination.handlePrevPage,
              handleBackToInitial: pagination.handleBackToInitial,
              handleGoToFinal: pagination.handleGoToFinal,
              changeQuantityOfItens: pagination.changeQuantityOfItens,
            }}
            checkbox={false}
          />
        )}
      </Box>
    </FlexLayout>
  );
}
