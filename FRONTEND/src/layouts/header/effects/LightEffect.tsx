export function LightEffect() {
  return (
    <>
      <style>{`
        @keyframes sun-pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.4;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.6;
          }
        }
        .sun-core {
          animation: sun-pulse 3s ease-in-out infinite;
        }
        @keyframes light-float {
          0% {
            transform: translateY(-10px) translateX(0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateY(70px) translateX(var(--tx, 20px)) scale(0.5);
            opacity: 0;
          }
        }
        .light {
          animation: light-float ease-out infinite;
          will-change: transform;
        }
      `}</style>
      <div className="sun-core absolute top-0 right-1/4 w-32 h-32 bg-yellow-300 rounded-full opacity-30 blur-2xl" />
      {[...Array(35)].map((_, i) => {
        const duration = 2 + Math.random() * 1.5;
        const delay = Math.random() * 1.5;
        const left = Math.random() * 100;
        const tx = (Math.random() - 0.5) * 40;
        const size = 2 + Math.random() * 3;

        return (
          <div
            key={`light-${i}`}
            className="light absolute pointer-events-none bg-white rounded-full"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              left: `${left}%`,
              top: "-10px",
              "--tx": `${tx}px`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              boxShadow: `0 0 ${size * 2}px rgba(255, 255, 150, 0.8)`,
              zIndex: 20,
            } as React.CSSProperties}
          />
        );
      })}
    </>
  );
}
