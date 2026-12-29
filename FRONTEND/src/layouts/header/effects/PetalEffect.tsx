export function PetalEffect() {
  return (
    <>
      <style>{`
        @keyframes petal-fall {
          0% {
            transform: translateY(-10px) translateX(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(70px) translateX(var(--tx, 20px)) rotate(360deg);
            opacity: 0;
          }
        }
        .petal {
          animation: petal-fall ease-in infinite;
          will-change: transform;
        }
      `}</style>
      {[...Array(30)].map((_, i) => {
        const duration = 2.5 + Math.random() * 1.5;
        const delay = Math.random() * 1.5;
        const left = Math.random() * 100;
        const tx = (Math.random() - 0.5) * 35;
        const colors = ["#fda4af", "#fbcfe8", "#f472b6", "#ec4899"];
        const color = colors[Math.floor(Math.random() * colors.length)];

        return (
          <div
            key={`petal-${i}`}
            className="petal absolute pointer-events-none"
            style={{
              width: "6px",
              height: "6px",
              background: color,
              borderRadius: "50% 0 50% 50%",
              left: `${left}%`,
              top: "-10px",
              "--tx": `${tx}px`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              zIndex: 20,
            } as React.CSSProperties}
          />
        );
      })}
    </>
  );
}
