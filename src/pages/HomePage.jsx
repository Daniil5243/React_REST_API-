import { useCallback, useDeferredValue, useMemo, useRef, useTransition } from 'react';
import { useSearchParams } from 'react-router';
import { useTasks } from '../TasksContext.jsx';
import { AddTaskForm } from '../components/AddTaskForm.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { TaskList } from '../components/TaskList.jsx';

export default function HomePage() {
  const { tasks, dispatch } = useTasks();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const searchRef = useRef(null);

  const rawFilter = searchParams.get('filter');
  const filter = ['active', 'done'].includes(rawFilter) ? rawFilter : 'all';
  const query = searchParams.get('q') ?? '';
  const deferredQuery = useDeferredValue(query);

  const changeFilter = (key) => {
    startTransition(() => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        if (key === 'all') {
          next.delete('filter');
        } else {
          next.set('filter', key);
        }
        return next;
      });
    });
  };

  const handleQueryChange = (newQuery) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (!newQuery) {
        next.delete('q');
      } else {
        next.set('q', newQuery);
      }
      return next;
    });
  };

  const handleAdd = useCallback((task) => {
    const newTask = typeof task === 'string' ? { id: Date.now(), text: task, done: false } : task;
    dispatch({ type: 'add', task: newTask });
  }, [dispatch]);

  const handleToggle = useCallback((id) => {
    dispatch({ type: 'toggle', id });
  }, [dispatch]);

  const handleRemove = useCallback((id) => {
    dispatch({ type: 'remove', id });
  }, [dispatch]);

  const handleRename = useCallback((id, text) => {
    dispatch({ type: 'rename', id, text });
  }, [dispatch]);

  const visibleTasks = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const byFilter = filter === 'all' || (filter === 'done' ? t.done : !t.done);
      return byFilter && t.text.toLowerCase().includes(q);
    });
  }, [tasks, deferredQuery, filter]);

  const doneCount = useMemo(() => tasks.filter((t) => t.done).length, [tasks]);

  return (
    <>
      <AddTaskForm onAdd={handleAdd} onOptimistic={() => {}} />
      <div className="toolbar">
        <SearchBox ref={searchRef} value={query} onChange={handleQueryChange} />
        <button onClick={() => { searchRef.current?.clear(); handleQueryChange(''); }}>
          Сбросить
        </button>
      </div>

      <div className="tabs">
        {[['all', 'Все'], ['active', 'Активные'], ['done', 'Готовые']].map(([key, label]) => (
          <button
            key={key}
            className={filter === key ? 'active' : ''}
            onClick={() => changeFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="muted">
        Всего: {tasks.length}, выполнено: {doneCount}
        {isPending && ' · обновляем...'}
      </p>

      <TaskList
        tasks={visibleTasks}
        onToggle={handleToggle}
        onRemove={handleRemove}
        onRename={handleRename}
      />
    </>
  );
}
