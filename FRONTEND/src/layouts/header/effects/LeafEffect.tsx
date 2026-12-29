export function LeafEffect() {
  return (
    <>
      <style>{`
        @keyframes leaf-fall {
          0% {
            transform: translateY(-10px) translateX(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(70px) translateX(var(--tx, 30px)) rotate(var(--rot, 360deg));
            opacity: 0;
          }
        }
        .leaf {
          animation: leaf-fall ease-in infinite;
          will-change: transform;
        }
      `}</style>
      {[...Array(35)].map((_, i) => {
        const duration = 2.5 + Math.random() * 1.5;
        const delay = Math.random() * 1.5;
        const left = Math.random() * 100;
        const tx = (Math.random() - 0.5) * 40;
        const rot = 180 + Math.random() * 360;
        const hues = [15, 25, 35, 0]; // red, orange tones
        const hue = hues[Math.floor(Math.random() * hues.length)];
        const size = 5 + Math.random() * 4;

        return (
          <div
            key={`leaf-${i}`}
            className="leaf absolute pointer-events-none"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              background: `hsl(${hue}, 85%, 50%)`,
              borderRadius: "50% 0 50% 50%",
              left: `${left}%`,
              top: "-10px",
              "--tx": `${tx}px`,
              "--rot": `${rot}deg`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              boxShadow: "0 1px 2px rgba(0, 0, 0, 0.2)",
              zIndex: 20,
            } as React.CSSProperties}
          />
        );
      })}
    </>
  );
}
