export function SnowEffect() {
  return (
    <>
      <style>{`
        @keyframes snowfall {
          0% {
            transform: translateY(-10px) translateX(0);
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(70px) translateX(var(--tx, 0px));
            opacity: 0;
          }
        }
        .snow {
          animation: snowfall linear infinite;
          will-change: transform;
        }
      `}</style>

      {[...Array(40)].map((_, i) => {
        const size = Math.random();
        const duration = 2 + Math.random() * 2;
        const delay = Math.random() * 1.5;
        const left = Math.random() * 100;
        const tx = (Math.random() - 0.5) * 40;

        let width = 3;
        let height = 3;
        let blur = 2;

        if (size > 0.7) {
          width = 6;
          height = 6;
          blur = 4;
        } else if (size > 0.4) {
          width = 4;
          height = 4;
          blur = 3;
        }

        return (
          <div
            key={`snow-${i}`}
            className="snow absolute pointer-events-none bg-white rounded-full"
            style={{
              left: `${left}%`,
              top: "-10px",
              width: `${width}px`,
              height: `${height}px`,
              "--tx": `${tx}px`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              opacity: 0.9,
              boxShadow: `0 0 ${blur}px rgba(255, 255, 255, 0.9), inset 0 0 ${blur}px rgba(255, 255, 255, 0.5)`,
              zIndex: 20,
            } as React.CSSProperties}
          />
        );
      })}
    </>
  );
}
