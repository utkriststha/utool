import { loan } from "../../lib/converters";
import { field } from "./shared/fields";
import ToolForm from "./shared/ToolForm";

export default function LoanCalculator() {
  return (
    <ToolForm
      title="Loan / Mortgage Calculator"
      description="Fixed rate with monthly payments. Excludes taxes, insurance and fees. The term is rounded to the nearest month. Use the same currency throughout."
      calculate={loan}
      fields={[
        field("principal", "Loan amount", "300000", { min: 0 }),
        field("rate", "Annual interest rate (%)", "6", { min: 0, max: 100 }),
        field("years", "Loan term (years)", "30", { min: 1 / 12, max: 100 }),
      ]}
    />
  );
}
