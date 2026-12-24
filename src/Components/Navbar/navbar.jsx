import { useState } from "react";
import { FiArrowRight, FiMenu, FiX } from "react-icons/fi";
import "./navbar.css";

export default function Navbar({ tools, activeId, onSelect }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="sidebar">
      <div className="brand-row">
        <a
          className="brand"
          href="#main-content"
          onClick={() => {
            onSelect("calculator");
            setOpen(false);
          }}
        >
          <span className="brand-mark">
            u<span>·</span>
          </span>
          U.Tool<span className="brand-dot">.</span>
        </a>
        <button
          className="menu-toggle"
          aria-label={open ? "Close tool menu" : "Open tool menu"}
          aria-expanded={open}
          aria-controls="tool-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <FiX /> : <FiMenu />}
        </button>
      </div>
      <nav
        id="tool-navigation"
        className={open ? "tool-navigation open" : "tool-navigation"}
        aria-label="Tools"
      >
        <p className="eyebrow">YOUR TOOLBOX</p>
        {tools.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            className={id === activeId ? "active" : ""}
            aria-current={id === activeId ? "page" : undefined}
            onClick={() => {
              onSelect(id);
              setOpen(false);
            }}
          >
            <Icon aria-hidden="true" />
            <span>{name}</span>
            {id === activeId && (
              <FiArrowRight className="nav-arrow" aria-hidden="true" />
            )}
          </button>
        ))}
      </nav>
    </aside>
  );
}
