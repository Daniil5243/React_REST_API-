import { memo } from 'react';
import { Link } from 'react-router';


export const TaskItem = memo(function TaskItem({ task, onToggle, onRemove, onRename }) {
  console.log('Рисуем задачу:', task.text);

  const handleEditClick = () => {
    const newText = prompt('Изменить текст задачи:', task.text);
    if (newText && newText.trim() !== '') {
      onRename(task.id, newText.trim());
    }
  };

  return (
    <li className={(task.done ? 'done ' : '') + (task.pending ? 'pending' : '')}>
      <input
        type="checkbox"
        checked={task.done}
        disabled={task.pending}
        onChange={() => onToggle(task.id)}
      />
        <span><Link to={'/tasks/' + task.id}>{task.text}</Link></span>

      <button
        disabled={task.pending}
        onClick={handleEditClick}
        style={{ marginLeft: '10px', backgroundColor: '#e5e7eb', color: '#000' }}
      >
        Редактировать
      </button>
      <button disabled={task.pending} onClick={() => onRemove(task.id)}>×</button>
    </li>
  );
});
