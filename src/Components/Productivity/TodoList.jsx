import { useState } from "react";
import useStored from "./hooks/useStored";
import "./productivity.css";

export default function TodoList() {
  const [items, setItems, status] = useStored(
    "utool.todos",
    [],
    (v) =>
      Array.isArray(v) &&
      v.every(
        (x) =>
          x &&
          typeof x.id === "string" &&
          typeof x.text === "string" &&
          typeof x.done === "boolean",
      ),
  );
  const [text, setText] = useState("");
  return (
    <section className="panel stack">
      <form
        className="actions todo-add"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) {
            setItems([
              ...items,
              { id: crypto.randomUUID(), text: text.trim(), done: false },
            ]);
            setText("");
          }
        }}
      >
        <label className="field">
          New task
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength="500"
            required
          />
        </label>
        <button className="primary" disabled={!text.trim()}>
          Add task
        </button>
      </form>
      <p>
        {items.filter((x) => x.done).length} of {items.length} complete
      </p>
      <ul className="todo-list">
        {items.map((item) => (
          <li key={item.id}>
            <label>
              <input
                type="checkbox"
                checked={item.done}
                onChange={() =>
                  setItems(
                    items.map((x) =>
                      x.id === item.id ? { ...x, done: !x.done } : x,
                    ),
                  )
                }
              />
              <span className={item.done ? "completed" : ""}>{item.text}</span>
            </label>
            <button
              aria-label={`Delete ${item.text}`}
              onClick={() => setItems(items.filter((x) => x.id !== item.id))}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      {!items.length && (
        <p>Your checklist is empty. Add your first task above.</p>
      )}
      <button
        disabled={!items.some((x) => x.done)}
        onClick={() => setItems(items.filter((x) => !x.done))}
      >
        Clear completed
      </button>
      <p role="status">{status}</p>
    </section>
  );
}
