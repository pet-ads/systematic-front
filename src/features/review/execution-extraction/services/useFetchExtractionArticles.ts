// External Library
import useSWR from "swr";
import { useMemo } from "react";

// Infra
import Axios from "../../../../infrastructure/http/axiosClient";

// Types
import ArticleInterface from "@features/review/shared/types/ArticleInterface";
import { StudyInterface } from "@features/review/shared/types/IStudy";
import { Params } from "@features/shared/types/params";

interface HttpResponse {
  studyReviews: ArticleInterface[] | StudyInterface[];
  systematicStudyId: string;
  size: number;
  page: number;
  totalElements: number;
  totalPages: number;
}

interface FetchParams extends Params {
  search?: string;
  searchField?: "title" | "authors" | "venue";
  status?: string | null;
  sortConfig?: {
    key: keyof ArticleInterface | string;
    direction: "asc" | "desc";
  } | null;
  userId?: string | null;
}

const EMPTY_PAGINATION_DATA: HttpResponse = {
  studyReviews: [],
  totalElements: 0,
  totalPages: 0,
  systematicStudyId: "",
  size: 0,
  page: 0,
};

const useFetchExtractionArticles = ({
  page = 0,
  size = 20,
  search = "",
  searchField = "title",
  status = null,
  sortConfig = null,
  userId = null,
}: FetchParams) => {
  const id = localStorage.getItem("systematicReviewId");

  const endpoint = userId
    ? `systematic-study/${id}/study-review/reviewer/${userId}/search`
    : `systematic-study/${id}/study-review/search`;

  const queryParams: Record<string, any> = {
    page,
    size,
    selectionStatus: "INCLUDED",
  };

  if (userId) {
    queryParams.stage = "EXTRACTION";
  }

  if (search) {
    queryParams[searchField] = search;
  }

  if (status) {
    queryParams.extractionStatus = status;
  }

  if (sortConfig) {
    let backendKey = String(sortConfig.key);

    if (backendKey === "studyReviewId") {
      backendKey = "id";
    }

    queryParams.sort = `${backendKey},${sortConfig.direction}`;
  }

  const swrKey = useMemo(() => {
    if (!id) return null;
    return [endpoint, queryParams];
  }, [id, endpoint, JSON.stringify(queryParams)]);

  const fetcher = async () => {
    if (!id) return EMPTY_PAGINATION_DATA;

    try {
      const response = await Axios.get<HttpResponse>(endpoint, {
        params: queryParams,
      });

      return response.data;
    } catch (error) {
      console.error("Error fetching articles", error);
      throw error;
    }
  };

  const { data, mutate, error, isLoading } = useSWR(swrKey, fetcher, {
    fallbackData: EMPTY_PAGINATION_DATA,
    revalidateOnFocus: true,
    revalidateOnMount: true,
    dedupingInterval: 5000,
    refreshInterval: 30000,
  });

  const articles = data?.studyReviews || [];
  const totalElements = data?.totalElements || 0;

  const calculatedPages = size > 0 ? Math.ceil(totalElements / size) : 0;
  const totalPages =
    calculatedPages > 0 ? calculatedPages : data?.totalPages || 0;

  return {
    articles: articles.filter(
      (art): art is ArticleInterface => "studyReviewId" in art,
    ),
    totalElements,
    totalPages,
    mutate,
    error,
    isLoading,
  };
};

export default useFetchExtractionArticles;
