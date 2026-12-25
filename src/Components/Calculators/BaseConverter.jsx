import { baseConversion } from "../../lib/converters";
import { field, choice } from "./shared/fields";
import ToolForm from "./shared/ToolForm";

export default function BaseConverter() {
  return (
    <ToolForm
      title="Number Base Converter"
      description="Convert signed whole numbers without losing precision. Enter digits without 0x, 0o or 0b prefixes. Negative numbers use a minus sign, not two’s complement."
      calculate={baseConversion}
      fields={[
        choice("base", "Input base", "10", [
          ["2", "Binary (2)"],
          ["8", "Octal (8)"],
          ["10", "Decimal (10)"],
          ["16", "Hexadecimal (16)"],
        ]),
        field("value", "Integer", "255", { type: "text", maxLength: 1024 }),
      ]}
    />
  );
}
