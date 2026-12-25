import {
  FiClock,
  FiHash,
  FiRefreshCw,
  FiType,
  FiGrid,
  FiActivity,
  FiMaximize,
  FiSmile,
} from "react-icons/fi";
import Pomodoro from "./Pomodoro";
import StopwatchCountdown from "./StopwatchCountdown";
import RandomGenerator from "./RandomGenerator";
import ListPicker from "./ListPicker";
import Scratchpad from "./Scratchpad";
import TodoList from "./TodoList";
import BreathingTimer from "./BreathingTimer";
import TypingTest from "./TypingTest";
import MediaTools from "./MediaTools";
import Counter from "./Counter";
import Joke from "./Joke";

// Menu order and labels for this section. Each tool has its own JSX file.
export const productivitySection = {
  id: "everyday",
  name: "Productivity & Everyday Tools",
  tools: [
    {
      id: "pomodoro",
      name: "Pomodoro Timer",
      icon: FiClock,
      component: Pomodoro,
    },
    {
      id: "stopwatch",
      name: "Stopwatch & Countdown Timer",
      icon: FiClock,
      component: StopwatchCountdown,
    },
    { id: "counter",
      name: "Counter", 
      icon: FiHash,
      component: Counter },
    {
      id: "random",
      name: "Random Number / Dice / Coin Flip",
      icon: FiHash,
      component: RandomGenerator,
    },
    {
      id: "picker",
      name: "Random Name / List Picker",
      icon: FiRefreshCw,
      component: ListPicker,
    },
    {
      id: "scratchpad",
      name: "Quick Scratchpad / Notepad",
      icon: FiType,
      component: Scratchpad,
    },
    {
      id: "todo",
      name: "Checklist / To-Do List",
      icon: FiGrid,
      component: TodoList,
    },
    {
      id: "breathing",
      name: "Breathing Exercise Timer",
      icon: FiActivity,
      component: BreathingTimer,
    },
    {
      id: "typing",
      name: "Typing Speed Test",
      icon: FiType,
      component: TypingTest,
    },
    {
      id: "media",
      name: "Screen Recorder / Mic / Webcam Test",
      icon: FiMaximize,
      component: MediaTools,
    },
    { id: "jokes", name: "Joke Generator", icon: FiSmile, component: Joke },
  ],
};
