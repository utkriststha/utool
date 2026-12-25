import { nutrition } from "../../lib/converters";
import { field, choice } from "./shared/fields";
import ToolForm from "./shared/ToolForm";
import BMI from "./shared/BMI";

export default function HealthCalculator() {
  return (
    <div className="stack health-tools">
      <section className="stack">
        <h2>BMI</h2>
        <BMI />
      </section>
      <ToolForm
        title="Calorie & Macro Calculator"
        description="Adult estimates using Mifflin–St Jeor. Macros use a 30% protein / 40% carbohydrate / 30% fat split. These estimates are not personalised medical or nutrition advice."
        calculate={nutrition}
        fields={[
          field("weight", "Weight (kg)", "70", { min: 30, max: 300 }),
          field("height", "Height (cm)", "175", { min: 91, max: 272 }),
          field("age", "Age (years)", "30", { min: 18, max: 100 }),
          choice("sex", "Sex used in BMR formula", "female", [
            ["female", "Female"],
            ["male", "Male"],
          ]),
          choice("activity", "Activity level", "1.2", [
            ["1.2", "Sedentary"],
            ["1.375", "Light exercise"],
            ["1.55", "Moderate exercise"],
            ["1.725", "Very active"],
            ["1.9", "Extra active"],
          ]),
          choice("goal", "Goal", "0", [
            ["0", "Maintain weight"],
            ["-250", "Lose weight (−250 kcal/day)"],
            ["250", "Gain weight (+250 kcal/day)"],
          ]),
        ]}
      />
    </div>
  );
}
