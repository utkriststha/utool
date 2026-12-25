import { aspect } from "../../lib/converters";
import { field, choice } from "./shared/fields";
import ToolForm from "./shared/ToolForm";

export default function AspectCalculator() {
  return (
    <ToolForm
      title="Aspect Ratio & Resolution"
      description="Reduce a resolution to its simplest ratio and resize proportionally. Output dimensions are rounded to whole pixels."
      calculate={aspect}
      fields={[
        field("width", "Original width (px)", "1920", { min: 1, step: 1 }),
        field("height", "Original height (px)", "1080", { min: 1, step: 1 }),
        choice("axis", "Resize using", "width", [
          ["width", "Target width"],
          ["height", "Target height"],
        ]),
        field("target", "Target dimension (px)", "1280", { min: 1, step: 1 }),
      ]}
    />
  );
}
