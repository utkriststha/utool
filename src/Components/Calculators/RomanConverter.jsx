import { toRoman, fromRoman } from "../../lib/converters";
import { field, choice } from "./shared/fields";
import ToolForm from "./shared/ToolForm";

export default function RomanConverter() {
  return (
    <ToolForm
      title="Roman Numeral Converter"
      description="Standard Roman numerals represent whole numbers from 1 to 3999."
      calculate={({ mode, decimal, roman }) =>
        mode === "roman"
          ? [["Roman numeral", toRoman(decimal)]]
          : [["Decimal number", String(fromRoman(roman))]]
      }
      fields={[
        choice("mode", "Direction", "roman", [
          ["roman", "Number → Roman"],
          ["decimal", "Roman → number"],
        ]),
        field("decimal", "Number", "2026", {
          min: 1,
          max: 3999,
          step: 1,
          show: (v) => v.mode === "roman",
        }),
        field("roman", "Roman numeral", "MMXXVI", {
          type: "text",
          maxLength: 20,
          show: (v) => v.mode === "decimal",
        }),
      ]}
    />
  );
}
