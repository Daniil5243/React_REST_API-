import {
  useCallback,
  useDeferredValue,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { useSearchParams } from "react-router";
import { useTasks } from "../TasksContext.jsx";
import { AddTaskForm } from "../components/AddTaskForm.jsx";
import { SearchBox } from "../components/SearchBox.jsx";
import { TaskList } from "../components/TaskList.jsx";

export default function HomePage() {
  const {
    tasks,
    loading,
    error,
    addTask,
    toggleTask,
    removeTask,
    reloadTasks,
  } = useTasks();

  const [optimisticTasks, addOptimisticTask] = useOptimistic(
    tasks,
    (currentTasks, newTask) => [
      ...currentTasks,
      { ...newTask, pending: true },
    ]
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const rawFilter = searchParams.get("filter");
  const filter = ["active", "done"].includes(rawFilter)
    ? rawFilter
    : "all";

  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("none");

  const deferredQuery = useDeferredValue(query);
  const [isPending, startTransition] = useTransition();
  const searchRef = useRef(null);

  const handleAdd = useCallback(
    (text) => addTask(text),
    [addTask]
  );

    const handleRemove = useCallback(
    (id) => {
      if (window.confirm("Вы действительно хотите удалить эту задачу?")) {
        removeTask(id);
      }
    },
    [removeTask]
  );


  const changeFilter = (key) => {
    startTransition(() => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        if (key === "all") {
          next.delete("filter");
        } else {
          next.set("filter", key);
        }
        return next;
      });
    });
  };

  const visibleTasks = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const filtered = optimisticTasks.filter((t) => {
      const byFilter = filter === "all" || (filter === "done" ? t.done : !t.done);
      return byFilter && t.text.toLowerCase().includes(q);
    });

    if (sortOrder === "asc") {
      return [...filtered].sort((a, b) => a.text.localeCompare(b.text));
    }
    if (sortOrder === "desc") {
      return [...filtered].sort((a, b) => b.text.localeCompare(a.text));
    }
    return filtered;
  }, [optimisticTasks, deferredQuery, filter, sortOrder]);


  const totalCount = tasks.length;
  const doneCount = useMemo(() => tasks.filter((t) => t.done).length, [tasks]);
  const activeCount = totalCount - doneCount;


  return (
    <>
      <AddTaskForm onAdd={handleAdd} onOptimistic={addOptimisticTask} />

      <div className="toolbar">
        <SearchBox ref={searchRef} value={query} onChange={setQuery} />
        <button onClick={() => searchRef.current?.clear()}>Сбросить</button>
      </div>

        <div className="tabs">
        {[["all", "Все"], ["active", "Активные"], ["done", "Готовые"]].map(([key, label]) => (
          <button
            key={key}
            className={filter === key ? "active" : ""}
            onClick={() => changeFilter(key)}
          >
            {label}
          </button>
        ))}

        <button
          className={sortOrder === "asc" ? "active" : ""}
          onClick={() => setSortOrder((prev) => (prev === "asc" ? "none" : "asc"))}
        >
          А → Я
        </button>
        <button
          className={sortOrder === "desc" ? "active" : ""}
          onClick={() => setSortOrder((prev) => (prev === "desc" ? "none" : "desc"))}
        >
          Я → А
        </button>
      </div>


      <p className="muted">
        Всего: {totalCount}, выполнено: {doneCount}, активных: {activeCount}
        {isPending && " · обновляем..."}
      </p>


      {loading && <p className="status">Загружаем задачи...</p>}

      {error && (
        <div className="status error">
          <p>Не удалось загрузить задачи: {error}</p>
          <button onClick={reloadTasks}>Повторить</button>
        </div>
      )}

      {!loading && !error && (
        <TaskList
          tasks={visibleTasks}
          onToggle={toggleTask}
          onRemove={handleRemove}
        />

      )}
    </>
  );
}
