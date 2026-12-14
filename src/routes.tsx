// External library
import { RouteObject, useRoutes } from "react-router-dom";

// Guard Component
import ProtectedRoute from "@features/auth/guards/ProtectedRoute";
import AgreementRoute from "@features/review/execution-agreement/guards/AgreementRoute";
import CollaborationRoute from "@features/review/planning-protocol/guards/CollaborationRoute";

// Pages Components

// Home
import Homepage from "@features/landing/pages/Homepage";
import CollaboratorsPage from "@features/landing/pages/Collaborators";

// User
import MyReviews from "@features/user/my-reviews/pages/MyReviews";
import Profile from "@features/user/profile/pages/Profile";

// Planning
import GeneralDefinition from "@features/review/planning-protocol/pages/GeneralDefinition";
import Picoc from "@features/review/planning-protocol/pages/Picoc";
import ResearchQuestions from "@features/review/planning-protocol/pages/ResearchQuestions";
import EligibilityCriteria from "@features/review/planning-protocol/pages/EligibilityCriteria";
import InformationSourcesAndSearchStrategy from "@features/review/planning-protocol/pages/InformationSourcesAndSearchStrategy";
import SelectionAndExtraction from "@features/review/planning-protocol/pages/SelectionAndExtraction";
import RiskOfBiasAssessment from "@features/review/planning-protocol/pages/RiskOfBiasAssessment";
import AnalysisAndSynthesisOfResults from "@features/review/planning-protocol/pages/AnalysisAndSynthesisOfResults";
import Collaboration from "@features/review/planning-protocol/pages/Collaboration";

// Execution
import Identification from "@features/review/execution-identification/pages/Identification";
import IdentificationSession from "@features/review/execution-identification/pages/IdentificationSession";
import IdentificationStudies from "@features/review/execution-identification/pages/IdentificationStudies";
import Selection from "@features/review/execution-selection/pages/Selection";
import Extraction from "@features/review/execution-extraction/pages/Extraction";
import AgreementSelection from "@features/review/execution-agreement/pages/AgreementSelection";
import AgreementExtraction from "@features/review/execution-agreement/pages/AgreementExtraction";

// Summarization
import Graphics from "@features/review/summarization-graphics/pages/Graphics";
import Visualization from "@features/review/summarization-visualization/pages/visualization";
import Finalization from "@features/review/summarization-finalization/pages/Finalization";
import Download from "@features/review/summarization-download/pages/download";

// Error Information
import Unauthorized from "@features/application/pages/UnauthorizedPage";
import ServerError from "@features/application/pages/ServerErrorPage";
import ConfirmAccount from "@features/auth/components/pages";

// Collaboration
import JoinReview from "@features/review/join-review/pages";

const routesList: RouteObject[] = [
  {
    path: "/",
    element: <Homepage />,
  },
  {
    path: "/home",
    element: <ProtectedRoute element={<MyReviews />} />,
  },
  {
    path: "/profile",
    element: <ProtectedRoute element={<Profile />} />,
  },
  {
    path: "/collaborators",
    element: <ProtectedRoute element={<CollaboratorsPage />} />,
  },
  {
    path: "/unauthorized",
    element: <Unauthorized />,
  },
  {
    path: "/server-error",
    element: <ServerError />,
  },
  {
    path: "/confirm-account",
    element: <ConfirmAccount />,
  },
  {
    path: "/join-review",
    element: <ProtectedRoute element={<JoinReview />} />,
  },
  {
    path: "/review/planning/protocol/general-definition",
    element: <ProtectedRoute element={<GeneralDefinition />} />,
  },
  {
    path: "/review/planning/protocol/picoc/:id",
    element: <ProtectedRoute element={<Picoc />} />,
  },
  {
    path: "/review/planning/protocol/research-questions/:id",
    element: <ProtectedRoute element={<ResearchQuestions />} />,
  },
  {
    path: "/review/planning/protocol/eligibility-criteria/:id",
    element: <ProtectedRoute element={<EligibilityCriteria />} />,
  },
  {
    path: "/review/planning/protocol/information-sources-and-search-strategy/:id",
    element: (
      <ProtectedRoute element={<InformationSourcesAndSearchStrategy />} />
    ),
  },
  {
    path: "/review/planning/protocol/selection-and-extraction/:id",
    element: <ProtectedRoute element={<SelectionAndExtraction />} />,
  },
  {
    path: "/review/planning/protocol/risk-of-bias-assessment/:id",
    element: <ProtectedRoute element={<RiskOfBiasAssessment />} />,
  },
  {
    path: "/review/planning/protocol/analysis-and-synthesis-of-results/:id",
    element: <ProtectedRoute element={<AnalysisAndSynthesisOfResults />} />,
  },
  {
    path: "/review/planning/protocol/collaboration/:id",
    element: (
      <ProtectedRoute
        element={<CollaborationRoute element={<Collaboration />} />}
      />
    ),
  },
  {
    path: "/review/execution/identification",
    element: <ProtectedRoute element={<Identification />} />,
  },
  {
    path: "/review/execution/identification/studies",
    element: <ProtectedRoute element={<IdentificationStudies />} />,
  },
  {
    path: "/review/execution/identification/:session",
    element: <ProtectedRoute element={<IdentificationSession />} />,
  },
  {
    path: "/review/execution/selection",
    element: <ProtectedRoute element={<Selection />} />,
  },
  {
    path: "/review/execution/agreement-selection",
    element: (
      <ProtectedRoute
        element={<AgreementRoute stage="selection" element={<AgreementSelection />} />}
      />
    ),
  },
  {
    path: "/review/execution/extraction",
    element: <ProtectedRoute element={<Extraction />} />,
  },
  {
    path: "/review/execution/agreement-extraction",
    element: (
      <ProtectedRoute
        element={<AgreementRoute stage="extraction" element={<AgreementExtraction />} />}
      />
    ),
  },
  {
    path: "/review/summarization/graphics",
    element: <ProtectedRoute element={<Graphics />} />,
  },
  {
    path: "/review/summarization/finalization",
    element: <ProtectedRoute element={<Finalization />} />,
  },
  {
    path: "/review/summarization/visualization",
    element: <ProtectedRoute element={<Visualization />} />,
  },
  {
    path: "/review/summarization/download",
    element: <ProtectedRoute element={<Download />} />,
  },
];

export default function AppRoutes() {
  const elementRoutes = useRoutes(routesList);
  return elementRoutes;
}
