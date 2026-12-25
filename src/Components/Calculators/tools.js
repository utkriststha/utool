import {
  FiGrid,
  FiRefreshCw,
  FiCalendar,
  FiClock,
  FiDollarSign,
  FiTrendingUp,
  FiActivity,
  FiMaximize,
  FiType,
  FiHash,
} from "react-icons/fi";
import StandardCalculator from "./StandardCalculator";
import UnitConverter from "./UnitConverter";
import DateCalculator from "./DateCalculator";
import TimeZoneConverter from "./TimeZoneConverter";
import LoanCalculator from "./LoanCalculator";
import InvestmentCalculator from "./InvestmentCalculator";
import HealthCalculator from "./HealthCalculator";
import AspectCalculator from "./AspectCalculator";
import RomanConverter from "./RomanConverter";
import BaseConverter from "./BaseConverter";
import CurrencyConverter from "./CurrencyConverter";

// Menu order and labels for this section. Each tool has its own JSX file.
export const calculatorsSection = {
  id: "calculators-converters",
  name: "Calculators & Converters",
  tools: [
    {
      id: "calculator",
      name: "Calculator & Percentages",
      icon: FiGrid,
      component: StandardCalculator,
    },
    {
      id: "units",
      name: "Unit Converter",
      icon: FiRefreshCw,
      component: UnitConverter,
    },
    {
      id: "date",
      name: "Date & Time Calculator",
      icon: FiCalendar,
      component: DateCalculator,
    },
    {
      id: "timezone",
      name: "Time Zones & World Clock",
      icon: FiClock,
      component: TimeZoneConverter,
    },
    {
      id: "loan",
      name: "Loan / Mortgage",
      icon: FiDollarSign,
      component: LoanCalculator,
    },
    {
      id: "investment",
      name: "Compound Interest & ROI",
      icon: FiTrendingUp,
      component: InvestmentCalculator,
    },
    {
      id: "bmi",
      name: "BMI, Calories & Macros",
      icon: FiActivity,
      component: HealthCalculator,
    },
    {
      id: "aspect",
      name: "Aspect Ratio & Resolution",
      icon: FiMaximize,
      component: AspectCalculator,
    },
    {
      id: "roman",
      name: "Roman Numerals",
      icon: FiType,
      component: RomanConverter,
    },
    {
      id: "base",
      name: "Number Bases",
      icon: FiHash,
      component: BaseConverter,
    },
    {
      id: "currency",
      name: "Currency Converter",
      icon: FiDollarSign,
      component: CurrencyConverter,
    },
  ],
};
