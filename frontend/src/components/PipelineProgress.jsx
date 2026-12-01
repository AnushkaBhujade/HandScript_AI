// PipelineProgress.jsx — Shows live progress through the GenAI stack
export default function PipelineProgress({ steps, currentStep }) {
  return (
    <div className="pipeline-progress">
      <h2 className="pipeline-title">Processing your notes...</h2>
      <div className="pipeline-steps">
        {steps.map((step, index) => {
          const status =
            index + 1 < currentStep ? "done" :
            index + 1 === currentStep ? "active" : "pending";
          return (
            <div key={step.id} className={`pipeline-step ${status}`}>
              <div className="step-connector" style={{ background: status === "done" ? step.color : "#e0e0e0" }} />
              <div className="step-dot" style={{ background: status !== "pending" ? step.color : "#e0e0e0" }}>
                {status === "done" ? "✓" : status === "active" ? <span className="spinner" /> : index + 1}
              </div>
              <div className="step-info">
                <span className="step-label">{step.icon} {step.label}</span>
                <span className="step-layer" style={{ color: step.color }}>{step.layer}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="processing-note">
        Powered by GPT-4o Vision + LangChain + SingleStore
      </div>
    </div>
  );
}
