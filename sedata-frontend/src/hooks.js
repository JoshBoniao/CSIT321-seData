import { useEffect, useRef, useState } from "react";

export function useCurrentUser() {
  let currentUser = null;

  try {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      currentUser = JSON.parse(storedUser);
    }
  } catch {
    currentUser = null;
  }

  return { currentUser };
}

// Loads data once on mount.
// `reload` fetches again after a change.
export function useFetch(loader, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const loaderRef = useRef(loader);
  const key = JSON.stringify(deps);

  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    let ignore = false;

    loaderRef.current()
      .then((result) => {
        if (!ignore) {
          setData(result);
          setError("");
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [tick, key]);

  return {
    data,
    loading,
    error,
    reload: () => setTick((t) => t + 1),
  };
}