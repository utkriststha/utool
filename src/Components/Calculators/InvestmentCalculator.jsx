import { investment } from "../../lib/converters";
import { field, choice } from "./shared/fields";
import ToolForm from "./shared/ToolForm";

export default function InvestmentCalculator() {
  return (
    <ToolForm
      title="Compound Interest & ROI"
      description="Assumes a constant nominal annual return and contributions at the end of each compounding period. ROI is total gain divided by contributions, not annualised. Excludes tax, fees and inflation."
      calculate={investment}
      fields={[
        field("principal", "Initial investment", "10000", { min: 0 }),
        field("rate", "Annual return (%)", "7", { min: -99, max: 100 }),
        field("years", "Years invested", "10", { min: 0, max: 100 }),
        choice("frequency", "Compounding & contribution frequency", "12", [
          ["1", "Annually"],
          ["4", "Quarterly"],
          ["12", "Monthly"],
          ["365", "Daily"],
        ]),
        field("contribution", "Contribution each period", "100", { min: 0 }),
      ]}
    />
  );
}
