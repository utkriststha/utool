import { percentage } from "../../lib/converters";
import { field, choice } from "./shared/fields";
import ToolForm from "./shared/ToolForm";
import Calculator from "./shared/Calculator";

export default function StandardCalculator() {
  return (
    <div className="calculator-pair">
      <Calculator />
      <ToolForm
        compact
        title="Percentage Calculator"
        calculate={percentage}
        fields={[
          choice("mode", "Calculation", "of", [
            ["of", "% of a number"],
            ["change", "Percentage change"],
            ["tip", "Tip & split bill"],
            ["discount", "Discount"],
          ]),
          field(
            "value",
            (v) => (v.mode === "change" ? "Original value" : "Amount"),
            "100",
          ),
          field("percent", "Percentage (%)", "15", {
            show: (v) => v.mode !== "change",
          }),
          field("next", "New value", "120", {
            show: (v) => v.mode === "change",
          }),
          field("people", "Number of people", "1", {
            min: 1,
            step: 1,
            show: (v) => v.mode === "tip",
          }),
        ]}
      />
    </div>
  );
}
