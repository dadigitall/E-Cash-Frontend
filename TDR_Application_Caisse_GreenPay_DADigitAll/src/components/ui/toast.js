/*
  Mini-store de notifications (remplace window.alert, qui bloque la page).
  Utilisation : toast.success("Titre", "Détail facultatif")
*/
let id = 0;
let items = [];
const listeners = new Set();

function emit() {
  listeners.forEach((l) => l(items));
}

function push(type, title, description, duration = 4800) {
  const t = { id: ++id, type, title, description };
  items = [...items, t].slice(-4);
  emit();
  if (duration > 0) setTimeout(() => dismiss(t.id), duration);
  return t.id;
}

export function dismiss(toastId) {
  items = items.filter((t) => t.id !== toastId);
  emit();
}

export function subscribe(listener) {
  listeners.add(listener);
  listener(items);
  return () => listeners.delete(listener);
}

export const toast = {
  success: (title, description) => push("success", title, description),
  error: (title, description) => push("error", title, description, 6500),
  info: (title, description) => push("info", title, description),
  warning: (title, description) => push("warning", title, description, 6000),
};
