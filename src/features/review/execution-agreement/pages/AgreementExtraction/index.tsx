import AgreementExecutionPage from "../AgreementExecutionPage";
import AgreementExtractionForm from "@features/review/execution-agreement/components/AgreementExtractionForm";

export default function AgreementExtraction() {
  return (
    <AgreementExecutionPage
      stage="extraction"
      renderDetailPanel={(study, { canJudge, reloadStudies, onBackToTable }) => (
        <AgreementExtractionForm
          study={study}
          canJudge={canJudge}
          onSubmitted={reloadStudies}
          onBackToTable={onBackToTable}
        />
      )}
    />
  );
}