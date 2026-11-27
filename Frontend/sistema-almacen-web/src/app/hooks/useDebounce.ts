import { useEffect, useState } from "react";

// Devuelve un valor que se actualiza solo cuando dejan de cambiar durante `delay` ms.
// Util para búsquedas: evita disparar una petición por cada tecla.
export function useDebounce<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);

  return debounced;
}