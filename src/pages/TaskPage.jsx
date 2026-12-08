import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useTasks } from "../TasksContext.jsx";

export default function TaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    tasks,
    loading,
    toggleTask,
    removeTask,
  } = useTasks();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  if (loading) {
    return <p className="status">Загружаем задачу...</p>;
  }

  const task = tasks.find((t) => String(t.id) === id);

  if (!task) {
    return (
      <section>
        <p>Задача не найдена.</p>
        <Link to="/">← К списку</Link>
      </section>
    );
  }

  async function handleToggle() {
    setSaving(true);
    setError(null);

    try {
      await toggleTask(task);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  
    
     async function handleRemove() {
    if (!window.confirm("Вы действительно хотите удалить эту задачу?")) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await removeTask(task.id);
      navigate("/");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
     }


  return (
    <section>
      <h2>{task.text}</h2>
      <p>Статус: {task.done ? "выполнена" : "не выполнена"}</p>

      {error && <p className="error">{error}</p>}

      <button disabled={saving} onClick={handleToggle}>
        {task.done ? "Вернуть в работу" : "Отметить выполненной"}
      </button>{" "}

      <Link to={`/tasks/${task.id}/edit`}>
        <button type="button" disabled={saving}>Редактировать</button>
      </Link>{" "}

      <button disabled={saving} onClick={handleRemove}>
        Удалить
      </button>{" "}

      <button disabled={saving} onClick={() => navigate(-1)}>
        Назад
      </button>

      <div>
        <Link className="back" to="/">← К списку</Link>
      </div>
    </section>
  );
}
