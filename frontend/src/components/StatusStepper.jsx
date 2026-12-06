import { STATUS_STEPS } from "../utils/format.js";

// Shows the 5 booking steps. The current step pulses.
export default function StatusStepper({ status }) {
  if (status === "Cancelled") {
    return (
      <div className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
        This booking was cancelled.
      </div>
    );
  }

  const current = STATUS_STEPS.indexOf(status);

  return (
    <ol className="flex w-full items-start">
      {STATUS_STEPS.map(function (step, index) {
        const done = index < current || status === "Completed";
        const now = index === current && status !== "Completed";
        const circle = done
          ? "bg-sea text-white"
          : now
          ? "bg-saffron text-ink step-now"
          : "bg-white text-slate-text border border-line";

        return (
          <li key={step} className="relative flex flex-1 flex-col items-center text-center">
            {index > 0 && (
              <span
                className={"absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 " + (index <= current || status === "Completed" ? "bg-sea" : "bg-line")}
              />
            )}
            <span className={"relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold " + circle}>
              {done ? "\u2713" : index + 1}
            </span>
            <span className={"mt-2 px-1 text-xs " + (now ? "font-bold text-ink" : "text-slate-text")}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
