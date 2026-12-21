import { forwardRef } from "react";
import ProcessImageReveal from "./gpt_ProcessImageReveal";
import type { ProcessStep } from "./gpt_processStepsData";

type ProcessPanelProps = {
  step: ProcessStep;
  phoneActive?: boolean;
};

const ProcessPanel = forwardRef<HTMLLIElement, ProcessPanelProps>(function ProcessPanel({ step, phoneActive }, ref) {
  return (
    <li id={`gpt-process-step-${Number(step.id)}`} className="gpt-process-panel" ref={ref} data-phone-active={phoneActive} aria-hidden={phoneActive === false || undefined}>
      <div className="gpt-process-panel-copy">
        <div className="gpt-process-copy-mask gpt-process-number-mask">
          <p className="gpt-process-number gpt-process-copy-rise">{step.id}</p>
        </div>
        <div>
          <div className="gpt-process-copy-mask">
            <h3 className="gpt-process-copy-rise">{step.title}</h3>
          </div>
          <div className="gpt-process-copy-mask gpt-process-body-mask">
            <p className="gpt-process-body gpt-process-copy-rise">{step.body}</p>
          </div>
        </div>
      </div>
      <ProcessImageReveal
        desktopImage={step.desktopImage}
        mobileImage={step.mobileImage}
        alt={step.imageAlt}
      />
    </li>
  );
});

export default ProcessPanel;
