
import { useEffect, useRef, useState } from "react";
import "./App.css";

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function App() {
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);

  const [mode, setMode] = useState("Focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  const intervalRef = useRef(null);
  const endTimeRef = useRef(null);
  const modeRef = useRef("Focus");

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const startTimer = () => {
    if (intervalRef.current !== null) return;

    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      const remaining = Math.ceil(
        (endTimeRef.current - Date.now()) / 1000
      );

      if (remaining > 0) {
        setSecondsLeft(remaining);
        return;
      }

      if (modeRef.current === "Focus") {
        setSessions((previous) => previous + 1);

        modeRef.current = "Break";
        setMode("Break");

        const nextDuration = breakMinutes * 60;
        setSecondsLeft(nextDuration);
        endTimeRef.current = Date.now() + nextDuration * 1000;
      } else {
        modeRef.current = "Focus";
        setMode("Focus");

        const nextDuration = focusMinutes * 60;
        setSecondsLeft(nextDuration);
        endTimeRef.current = Date.now() + nextDuration * 1000;
      }
    }, 250);
  };

  const pauseTimer = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (endTimeRef.current !== null) {
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000)
      );

      setSecondsLeft(remaining);
    }

    setIsRunning(false);
  };

  const resetTimer = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    modeRef.current = "Focus";
    setMode("Focus");
    setSecondsLeft(focusMinutes * 60);
    setIsRunning(false);
    endTimeRef.current = null;
  };

  const changeFocusMinutes = (value) => {
    const minutes = Math.min(60, Math.max(1, Number(value) || 1));
    setFocusMinutes(minutes);

    if (!isRunning && mode === "Focus") {
      setSecondsLeft(minutes * 60);
    }
  };

  const changeBreakMinutes = (value) => {
    const minutes = Math.min(60, Math.max(1, Number(value) || 1));
    setBreakMinutes(minutes);

    if (!isRunning && mode === "Break") {
      setSecondsLeft(minutes * 60);
    }
  };

  useEffect(() => {
    if (isRunning) {
      document.title = `${formatTime(secondsLeft)} - ${mode}`;
    } else {
      document.title = "Pomodoro Timer";
    }
  }, [secondsLeft, mode, isRunning]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <div className="container">
      <h1>Pomodoro Timer</h1>

      <div className="timer-card">
        <p className="mode">{mode} Session</p>

        <h2 className="time">{formatTime(secondsLeft)}</h2>

        <p className="sessions">
          Completed focus sessions: {sessions}
        </p>

        <div className="buttons">
          <button onClick={startTimer} disabled={isRunning}>
            Start
          </button>

          <button onClick={pauseTimer} disabled={!isRunning}>
            Pause
          </button>

          <button onClick={resetTimer}>
            Reset
          </button>
        </div>
      </div>

      <div className="settings">
        <h2>Timer Settings</h2>

        <label>
          Focus minutes (1–60)
          <input
            type="number"
            min="1"
            max="60"
            value={focusMinutes}
            disabled={isRunning}
            onChange={(e) => changeFocusMinutes(e.target.value)}
          />
        </label>

        <label>
          Break minutes (1–60)
          <input
            type="number"
            min="1"
            max="60"
            value={breakMinutes}
            disabled={isRunning}
            onChange={(e) => changeBreakMinutes(e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}

export default App;
