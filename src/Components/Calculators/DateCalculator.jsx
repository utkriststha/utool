import { dateCalculation } from "../../lib/converters";
import { field, choice } from "./shared/fields";
import { today } from "./shared/today";
import ToolForm from "./shared/ToolForm";

export default function DateCalculator() {
  return (
    <ToolForm
      title="Date & Time Calculator"
      description="Calendar days, independent of daylight saving. Differences exclude the start date and are negative when the end is earlier. Feb 29 birthdays reach their next year on March 1 in non-leap years."
      calculate={dateCalculation}
      fields={[
        choice("mode", "Calculation", "between", [
          ["between", "Days between dates"],
          ["age", "Age calculator"],
          ["add", "Add / subtract days"],
        ]),
        field(
          "start",
          (v) => (v.mode === "age" ? "Date of birth" : "Start date"),
          today(),
          { type: "date" },
        ),
        field(
          "end",
          (v) => (v.mode === "age" ? "Age as of" : "End date"),
          today(),
          { type: "date", show: (v) => v.mode !== "add" },
        ),
        field("days", "Days to add (negative to subtract)", "7", {
          step: 1,
          show: (v) => v.mode === "add",
        }),
      ]}
    />
  );
}
