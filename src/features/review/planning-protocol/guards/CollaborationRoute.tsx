import React from "react";
import { Navigate } from "react-router-dom";

import { useCollaboratorPresence } from "@features/review/shared/hooks/useHasCollaborators";
import LoadingPage from "@features/application/pages/LoadingPage";

interface CollaborationRouteProps {
  element: React.ReactElement;
}

export default function CollaborationRoute({ element }: CollaborationRouteProps) {
  const { hasCollaborators, isLoading } = useCollaboratorPresence();

  if (isLoading) return <LoadingPage />;

  if (hasCollaborators === false) return <Navigate to="/unauthorized" replace />;

  return element;
}
