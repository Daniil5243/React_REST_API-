import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useTasks } from '../TasksContext.jsx';

export default function EditTaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, dispatch } = useTasks();
  const task = tasks.find((t) => String(t.id) === id);

  const [text, setText] = useState(task ? task.text : '');

  if (!task) {
    return (
      <section>
        <p>Задача не найдена.</p>
        <Link to="/">← К списку</Link>
      </section>
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    dispatch({ type: 'rename', id: task.id, text: text.trim() });
    navigate(`/tasks/${task.id}`);
  }

  return (
    <section>
      <h2>Редактирование задачи</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />{' '}
        <button type="submit">Сохранить</button>{' '}
        <button type="button" onClick={() => navigate(-1)}>Отмена</button>
      </form>
    </section>
  );
}
