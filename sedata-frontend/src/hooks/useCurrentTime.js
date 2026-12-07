import { useEffect, useState } from "react";

export default function useCurrentTime() {
  const [currentTime, setCurrentTime] = useState(
    () => Date.now()
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return currentTime;
}