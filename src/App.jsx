import { useState } from "react";
import {
  FiActivity,
  FiDollarSign,
  FiGrid,
  FiHash,
  FiSmile,
} from "react-icons/fi";
import BMI from "./Components/BMI/bmi";
import Navbar from "./Components/Navbar/navbar";
import Calculator from "./Components/Calculator/calculator";
import Counter from "./Components/Counter/counter";
import Joke from "./Components/JokeGenerator/joke";
import CurrencyConverter from "./Components/CurrencyConverter/currencyConverter";
import "./App.css";

const tools = [
  {
    id: "calculator",
    name: "Calculator",
    icon: FiGrid,
    component: Calculator,
  },
  {
    id: "bmi",
    name: "BMI Calculator",
    icon: FiActivity,
    component: BMI,
  },
  {
    id: "counter",
    name: "Counter",
    icon: FiHash,
    component: Counter,
  },
  {
    id: "jokes",
    name: "Joke Generator",
    icon: FiSmile,
    component: Joke,
  },
  {
    id: "currency",
    name: "Currency Converter",
    icon: FiDollarSign,
    component: CurrencyConverter,
  },
];

export default function App() {
  const [activeId, setActiveId] = useState("calculator");
  const active = tools.find((tool) => tool.id === activeId);
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to tool
      </a>
      <Navbar tools={tools} activeId={activeId} onSelect={setActiveId} />
      <div className="workspace">
        <main id="main-content" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <h1>{active.name}</h1>
            </div>
            <span className="tool-number">
              0{tools.findIndex((tool) => tool.id === activeId) + 1} / 05
            </span>
          </div>
          {tools.map(({ id, component: Component }) => (
            <div key={id} hidden={id !== activeId}>
              <Component />
            </div>
          ))}
        </main>

      </div>
    </div>
  );
}
