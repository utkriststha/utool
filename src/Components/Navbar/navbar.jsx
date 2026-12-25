import useStored from "../../hooks/useStored";
import {
  FiArrowRight,
  FiChevronDown,
  FiChevronRight,
  FiMenu,
  FiX,
} from "react-icons/fi";
import "./navbar.css";

export default function Navbar({ sections, activeId, onSelect }) {
  const [open, setOpen] = useStored("utool.navigation.open", true);
  const [expandedSections, setExpandedSections] = useStored(
    "utool.navigation.expandedSections",
    [],
    (value) =>
      Array.isArray(value) &&
      value.every((id) => sections.some((section) => section.id === id)),
  );

  function toggleSection(id) {
    setExpandedSections((previous) =>
      previous.includes(id)
        ? previous.filter((sectionId) => sectionId !== id)
        : [...previous, id],
    );
  }

  return (
    <aside className={`sidebar${open ? "" : " collapsed"}`}>
      <div className="brand-row">
        {open && (
          <a
            className="brand"
            href="#main-content"
            onClick={() => onSelect(sections[0].tools[0].id)}
          >
            <span className="brand-mark">
              u<span>·</span>
            </span>
            U.Tool<span className="brand-dot">.</span>
          </a>
        )}
        <button
          className="menu-toggle"
          aria-label={open ? "Collapse navigation" : "Expand navigation"}
          title={open ? "Collapse navigation" : "Expand navigation"}
          aria-expanded={open}
          aria-controls="tool-navigation"
          onClick={() => setOpen((previous) => !previous)}
        >
          {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </button>
      </div>
      <nav
        id="tool-navigation"
        className="tool-navigation"
        aria-label="Tools"
        hidden={!open}
      >
        <p className="eyebrow">YOUR TOOLBOX</p>
        {sections.map((section) => {
          const expanded = expandedSections.includes(section.id);
          return (
            <section
              className="nav-section"
              key={section.id}
              aria-labelledby={`nav-${section.id}`}
            >
              <h2 className="nav-section-title">
                <button
                  id={`nav-${section.id}`}
                  className="section-toggle"
                  aria-expanded={expanded}
                  aria-controls={`tools-${section.id}`}
                  onClick={() => toggleSection(section.id)}
                >
                  <span>{section.name}</span>
                  <span className="section-count">{section.tools.length}</span>
                  {expanded ? (
                    <FiChevronDown aria-hidden="true" />
                  ) : (
                    <FiChevronRight aria-hidden="true" />
                  )}
                </button>
              </h2>
              <div id={`tools-${section.id}`} hidden={!expanded}>
                {section.tools.map(({ id, name, icon: Icon }) => (
                  <button
                    key={id}
                    className={id === activeId ? "active" : ""}
                    aria-current={id === activeId ? "page" : undefined}
                    onClick={() => onSelect(id)}
                  >
                    <Icon aria-hidden="true" />
                    <span>{name}</span>
                    {id === activeId && (
                      <FiArrowRight className="nav-arrow" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </nav>
    </aside>
  );
}
