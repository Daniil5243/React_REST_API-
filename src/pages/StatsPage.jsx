import { Link } from 'react-router';
import { useTasks } from '../TasksContext.jsx';

export default function StatsPage() {
  const { tasks } = useTasks();
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const active = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <section>
      <h2>Статистика задач</h2>
      <ul>
        <li>Всего задач: <strong>{total}</strong></li>
        <li>Выполнено: <strong>{done}</strong></li>
        <li>Осталось: <strong>{active}</strong></li>
        <li>Прогресс выполнения: <strong>{percent}%</strong></li>
      </ul>
      <Link className="back" to="/">← На главную</Link>
    </section>
  );
}
