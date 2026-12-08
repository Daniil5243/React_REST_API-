export async function fetchTip(signal) {
  await new Promise((r) => setTimeout(r, 300));
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const tips = [
    "Двойной клик по задаче позволяет быстро её переименовать.",
    "Фильтры сохраняются в адресной строке браузера.",
  ];
  return tips[Math.floor(Math.random() * tips.length)];
}
