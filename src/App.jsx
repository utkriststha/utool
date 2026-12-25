import useStored from "./hooks/useStored";
import { useState } from "react";
import Navbar from "./Components/Navbar/navbar";
import { sections } from "./lib/toolRegistry";
import "./App.css";

const tools = sections.flatMap((section) =>
  section.tools.map((tool) => ({ ...tool, section })),
);
export default function App() {
  const [activeId, setActiveId] = useStored(
    "utool.App.activeId",
    tools[0].id,
    (value) => tools.some((tool) => tool.id === value),
  );
  const [visited, setVisited] = useState([activeId]);
  const active = tools.find((tool) => tool.id === activeId) ?? tools[0];
  function select(id) {
    setActiveId(id);
    setVisited((previous) =>
      previous.includes(id) ? previous : [...previous, id],
    );
  }
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to tool
      </a>
      <Navbar sections={sections} activeId={active.id} onSelect={select} />
      <div className="workspace">
        <main id="main-content" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <p className="eyebrow section-label">{active.section.name}</p>
              <h1>{active.name}</h1>
            </div>
          </div>
          {tools
            .filter(({ id }) => visited.includes(id))
            .map(({ id, component: Component }) => (
              <div key={id} hidden={id !== active.id}>
                <Component active={id === active.id} />
              </div>
            ))}
        </main>
      </div>
    </div>
  );
}
