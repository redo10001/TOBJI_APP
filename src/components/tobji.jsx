import { useState, useEffect, useCallback, useRef } from "react";

const DHIKR_LIST = [
  {
    id: 1,
    latin: "Subhanallah",
    arabic: "سُبْحَانَ اللهِ",
    meaning: "Glory be to Allah",
    target: 33,
  },
  {
    id: 2,
    latin: "Alhamdulillah",
    arabic: "الْحَمْدُ لِلَّهِ",
    meaning: "All praise is due to Allah",
    target: 33,
  },
  {
    id: 3,
    latin: "Allahu Akbar",
    arabic: "اللهُ أَكْبَرُ",
    meaning: "Allah is the Greatest",
    target: 34,
  },
  {
    id: 4,
    latin: "La ilaha illallah",
    arabic: "لَا إِلَٰهَ إِلَّا اللهُ",
    meaning: "There is no god but Allah",
    target: 100,
  },
  {
    id: 5,
    latin: "Astaghfirullah",
    arabic: "أَسْتَغْفِرُ اللهَ",
    meaning: "I seek forgiveness from Allah",
    target: 100,
  },
];

const STARS = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  top: Math.random() * 100,
  left: Math.random() * 100,
  size: Math.random() * 2.5 + 0.8,
  delay: Math.random() * 4,
  duration: Math.random() * 3 + 2,
}));

export default function Tasbih() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [count, setCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [ripples, setRipples] = useState([]);
  const [isPressed, setIsPressed] = useState(false);
  const [showMashallah, setShowMashallah] = useState(false);
  const rippleIdRef = useRef(0);
  const mashallahTimerRef = useRef(null);

  const dhikr = DHIKR_LIST[selectedIdx];
  const isCompleted = count >= dhikr.target;
  const progress = Math.min(count / dhikr.target, 1);

  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference * (1 - progress);

  const triggerRipple = useCallback((x, y) => {
    const id = rippleIdRef.current++;
    setRipples((prev) => [...prev, { id, x, y }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 700);
  }, []);

  const increment = useCallback(
    (x = "50%", y = "50%") => {
      if (isCompleted) return;
      setCount((c) => {
        const next = c + 1;
        if (next >= dhikr.target) {
          if (mashallahTimerRef.current) clearTimeout(mashallahTimerRef.current);
          setShowMashallah(true);
          mashallahTimerRef.current = setTimeout(() => setShowMashallah(false), 3000);
        }
        return next;
      });
      setTotalCount((t) => t + 1);
      triggerRipple(x, y);
    },
    [isCompleted, dhikr.target, triggerRipple]
  );

  const handleButtonClick = useCallback(
    (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      increment(x, y);
    },
    [increment]
  );

  const handleReset = useCallback(() => {
    setCount(0);
    setShowMashallah(false);
  }, []);

  const handleSelectDhikr = useCallback((idx) => {
    setSelectedIdx(idx);
    setCount(0);
    setShowMashallah(false);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        increment();
        setIsPressed(true);
        setTimeout(() => setIsPressed(false), 150);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [increment]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg, #0f1b2d 0%, #1a2d4a 50%, #0d2235 100%)",
        fontFamily: "Georgia, 'Times New Roman', serif",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingBottom: "2rem",
      }}
    >
      {/* Twinkling Stars */}
      {STARS.map((star) => (
        <span
          key={star.id}
          style={{
            position: "absolute",
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.9)",
            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
            pointerEvents: "none",
          }}
        />
      ))}

      {/* Golden Moon */}
      <div
        style={{
          position: "absolute",
          top: "1.5rem",
          right: "2rem",
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 35%, #ffe082, #f9a825 60%, #e65100)",
          boxShadow: "0 0 30px 10px rgba(249,168,37,0.35), 0 0 60px 20px rgba(249,168,37,0.15)",
          pointerEvents: "none",
        }}
      />

      {/* Header */}
      <div style={{ textAlign: "center", marginTop: "2rem", marginBottom: "1.25rem", zIndex: 1 }}>
        <h1
          style={{
            color: "#f9a825",
            fontSize: "1.5rem",
            letterSpacing: "0.15em",
            textShadow: "0 0 18px rgba(249,168,37,0.6)",
            fontWeight: "bold",
            margin: 0,
          }}
        >
          ✦ Ramadan Kareem ✦
        </h1>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem", marginTop: "0.3rem", letterSpacing: "0.1em" }}>
          Digital Tasbih Counter
        </p>
      </div>

      {/* Dhikr Selector Pills */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.5rem",
          justifyContent: "center",
          padding: "0 1rem",
          maxWidth: "480px",
          marginBottom: "1.25rem",
          zIndex: 1,
        }}
      >
        {DHIKR_LIST.map((d, i) => (
          <button
            key={d.id}
            onClick={() => handleSelectDhikr(i)}
            style={{
              padding: "0.4rem 1rem",
              borderRadius: "9999px",
              border: selectedIdx === i ? "1.5px solid #f9a825" : "1.5px solid rgba(255,255,255,0.15)",
              background:
                selectedIdx === i
                  ? "linear-gradient(135deg, rgba(249,168,37,0.25), rgba(249,168,37,0.1))"
                  : "rgba(255,255,255,0.05)",
              color: selectedIdx === i ? "#ffe082" : "rgba(255,255,255,0.6)",
              fontSize: "0.78rem",
              cursor: "pointer",
              backdropFilter: "blur(8px)",
              transition: "all 0.25s ease",
              fontFamily: "Georgia, serif",
              letterSpacing: "0.02em",
            }}
          >
            {d.latin}
          </button>
        ))}
      </div>

      {/* Dhikr Card */}
      <div
        style={{
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "1.25rem",
          padding: "1.5rem 2rem",
          textAlign: "center",
          maxWidth: "360px",
          width: "90%",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)",
          marginBottom: "1.5rem",
          zIndex: 1,
        }}
      >
        <div
          style={{
            fontSize: "2.2rem",
            color: "#ffe082",
            fontFamily: "'Amiri', Georgia, serif",
            direction: "rtl",
            lineHeight: 1.6,
            textShadow: "0 0 12px rgba(255,224,130,0.4)",
            marginBottom: "0.6rem",
          }}
        >
          {dhikr.arabic}
        </div>
        <div
          style={{
            color: "rgba(255,255,255,0.85)",
            fontSize: "1.05rem",
            fontStyle: "italic",
            marginBottom: "0.2rem",
            letterSpacing: "0.03em",
          }}
        >
          {dhikr.latin}
        </div>
        <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", letterSpacing: "0.05em" }}>
          {dhikr.meaning}
        </div>
      </div>

      {/* Count Display + Progress Ring */}
      <div style={{ position: "relative", marginBottom: "0.75rem", zIndex: 1 }}>
        <svg width="128" height="128" viewBox="0 0 128 128">
          <circle cx="64" cy="64" r="54" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="7" />
          <circle
            cx="64"
            cy="64"
            r="54"
            fill="none"
            stroke={isCompleted ? "#f9a825" : "#4fc3f7"}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 64 64)"
            style={{
              transition: "stroke-dashoffset 0.4s ease, stroke 0.4s ease",
              filter: isCompleted ? "drop-shadow(0 0 6px #f9a825)" : "drop-shadow(0 0 4px #4fc3f7)",
            }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontSize: "2rem",
              fontWeight: "bold",
              color: isCompleted ? "#ffe082" : "#ffffff",
              textShadow: isCompleted ? "0 0 20px rgba(255,224,130,0.8)" : "none",
              transition: "all 0.3s ease",
              lineHeight: 1,
            }}
          >
            {count}
          </span>
          <span style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginTop: "2px" }}>
            / {dhikr.target}
          </span>
        </div>
      </div>

      {/* Mashallah Message */}
      <div
        style={{
          height: "1.8rem",
          marginBottom: "0.5rem",
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {showMashallah && (
          <span
            style={{
              color: "#ffe082",
              fontSize: "1rem",
              fontWeight: "bold",
              letterSpacing: "0.05em",
              animation: "bounceIn 0.5s ease",
              textShadow: "0 0 14px rgba(255,224,130,0.7)",
            }}
          >
            🌟 Mashallah! Completed!
          </span>
        )}
      </div>

      {/* Tap Button */}
      <div style={{ position: "relative", zIndex: 1, marginBottom: "1.5rem" }}>
        <button
          onClick={handleButtonClick}
          disabled={isCompleted}
          style={{
            width: "160px",
            height: "160px",
            borderRadius: "50%",
            border: isCompleted
              ? "2px solid rgba(249,168,37,0.4)"
              : "2px solid rgba(79,195,247,0.5)",
            background: isCompleted
              ? "radial-gradient(circle at 40% 35%, #4a3800, #2a2000)"
              : isPressed
              ? "radial-gradient(circle at 40% 35%, #1565c0, #0a3d6b)"
              : "radial-gradient(circle at 40% 35%, #1e88e5, #0d47a1)",
            boxShadow: isCompleted
              ? "0 0 20px rgba(249,168,37,0.2), inset 0 2px 0 rgba(255,255,255,0.05)"
              : isPressed
              ? "0 2px 8px rgba(0,0,0,0.5), inset 0 2px 6px rgba(0,0,0,0.4)"
              : "0 8px 30px rgba(30,136,229,0.45), 0 0 60px rgba(30,136,229,0.15), inset 0 2px 0 rgba(255,255,255,0.15)",
            cursor: isCompleted ? "not-allowed" : "pointer",
            transform: isPressed ? "scale(0.95) translateY(2px)" : "scale(1) translateY(0)",
            transition: "all 0.12s ease",
            position: "relative",
            overflow: "hidden",
            outline: "none",
          }}
          onMouseDown={() => setIsPressed(true)}
          onMouseUp={() => setIsPressed(false)}
          onMouseLeave={() => setIsPressed(false)}
          onTouchStart={() => setIsPressed(true)}
          onTouchEnd={() => setIsPressed(false)}
        >
          {/* Inner bead highlight */}
          <div
            style={{
              position: "absolute",
              top: "18%",
              left: "22%",
              width: "35%",
              height: "20%",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.2)",
              filter: "blur(4px)",
              pointerEvents: "none",
            }}
          />
          {/* Ripples */}
          {ripples.map((r) => (
            <span
              key={r.id}
              style={{
                position: "absolute",
                left: typeof r.x === "number" ? r.x : "50%",
                top: typeof r.y === "number" ? r.y : "50%",
                transform: "translate(-50%, -50%)",
                width: "200px",
                height: "200px",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                animation: "ripple 0.7s ease-out forwards",
                pointerEvents: "none",
              }}
            />
          ))}
          <span
            style={{
              position: "relative",
              zIndex: 1,
              color: isCompleted ? "#f9a825" : "rgba(255,255,255,0.9)",
              fontSize: "0.75rem",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              display: "block",
              textAlign: "center",
              lineHeight: 1.4,
            }}
          >
            {isCompleted ? "✦ Done ✦" : "Tap"}
          </span>
        </button>
      </div>

      {/* Controls Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "2rem",
          zIndex: 1,
          marginBottom: "1rem",
        }}
      >
        <button
          onClick={handleReset}
          style={{
            padding: "0.5rem 1.5rem",
            borderRadius: "9999px",
            border: "1px solid rgba(255,255,255,0.2)",
            background: "rgba(255,255,255,0.06)",
            color: "rgba(255,255,255,0.6)",
            cursor: "pointer",
            fontSize: "0.8rem",
            fontFamily: "Georgia, serif",
            letterSpacing: "0.08em",
            backdropFilter: "blur(8px)",
            transition: "all 0.2s ease",
          }}
        >
          Reset
        </button>

        <div style={{ textAlign: "center" }}>
          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.65rem", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Total
          </div>
          <div style={{ color: "#4fc3f7", fontSize: "1.3rem", fontWeight: "bold", textShadow: "0 0 10px rgba(79,195,247,0.5)" }}>
            {totalCount}
          </div>
        </div>
      </div>

      {/* Keyboard hint */}
      <p style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.65rem", letterSpacing: "0.08em", zIndex: 1, margin: "0 0 1.5rem" }}>
        Space / Enter to count
      </p>

      {/* Arabic Footer */}
      <div
        style={{
          zIndex: 1,
          textAlign: "center",
          borderTop: "1px solid rgba(255,255,255,0.07)",
          paddingTop: "1rem",
          width: "80%",
          maxWidth: "300px",
        }}
      >
        <div
          style={{
            fontFamily: "'Amiri', Georgia, serif",
            fontSize: "1.4rem",
            color: "rgba(249,168,37,0.7)",
            direction: "rtl",
            letterSpacing: "0.05em",
          }}
        >
          مُبَارَكٌ رَمَضَانُ
        </div>
      </div>

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.3); }
        }
        @keyframes ripple {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0.5; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
        }
        @keyframes bounceIn {
          0% { transform: scale(0.5) translateY(10px); opacity: 0; }
          60% { transform: scale(1.15) translateY(-3px); opacity: 1; }
          80% { transform: scale(0.95); }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}