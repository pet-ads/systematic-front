import { useState, useEffect } from "react";
import Axios from "../../../../infrastructure/http/axiosClient";

export interface CollaboratorPresence {
  hasCollaborators: boolean | null;
  isLoading: boolean;
}

export function useCollaboratorPresence(): CollaboratorPresence {
  const id = localStorage.getItem("systematicReviewId");

  const [state, setState] = useState<CollaboratorPresence>(() => {
    return { hasCollaborators: null, isLoading: !!id };
  });

  useEffect(() => {
    if (!id) {
      setState({ hasCollaborators: null, isLoading: false });
      return;
    }

    let cancelled = false;
    setState({ hasCollaborators: null, isLoading: true });

    Axios.get(`systematic-study/${id}/collaborators`)
      .then((response) => {
        const collaborators: unknown = response.data?.collaborators;
        if (!Array.isArray(collaborators)) {
          if (!cancelled) setState({ hasCollaborators: null, isLoading: false });
          return;
        }

        if (!cancelled) {
          setState({
            hasCollaborators: collaborators.length > 1,
            isLoading: false,
          });
        }
      })
      .catch((error) => {
        console.error("Error checking collaborators", error);
        if (!cancelled) setState({ hasCollaborators: null, isLoading: false });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return state;
}

export default function useHasCollaborators(): boolean {
  return useCollaboratorPresence().hasCollaborators === true;
}