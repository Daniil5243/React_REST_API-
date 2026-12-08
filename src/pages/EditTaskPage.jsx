import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useTasks } from "../TasksContext.jsx";

export default function EditTaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, loading, updateTask } = useTasks();

  const task = tasks.find((t) => String(t.id) === id);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (task) {
      setText(task.text);
    }
  }, [task]);

  if (loading) {
    return <p className="status">Загружаем задачу...</p>;
  }

  if (!task) {
    return (
      <section>
        <p>Задача не найдена.</p>
        <Link to="/">← К списку</Link>
      </section>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setSaving(true);
    setError(null);

    try {
      await updateTask(task.id, { text: trimmed });
      navigate(`/tasks/${task.id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <section>
      <h2>Редактирование задачи</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={text}
          disabled={saving}
          onChange={(e) => setText(e.target.value)}
        />{" "}
        <button type="submit" disabled={saving}>
          {saving ? "Сохраняем..." : "Сохранить"}
        </button>{" "}
        <button type="button" disabled={saving} onClick={() => navigate(-1)}>
          Отмена
        </button>
      </form>
    </section>
  );
}
