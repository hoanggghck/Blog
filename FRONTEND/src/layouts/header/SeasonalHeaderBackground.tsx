import { LeafEffect } from "./effects/LeafEffect";
import { LightEffect } from "./effects/LightEffect";
import { PetalEffect } from "./effects/PetalEffect";
import { SnowEffect } from "./effects/SnowEffect";
import { getSeason } from "@/lib/season";
import { cn } from "@/lib/utils";

export default function SeasonalHeaderBackground() {
  const season = getSeason();

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className={cn(
        "absolute inset-0 bg-linear-to-r",
        season.gradientFrom,
        season.gradientTo,
      )} />
      <div className="absolute inset-0 bg-white/65 backdrop-blur-md z-10" />
      {season.season === "winter" && <SnowEffect />}
      {season.season === "spring" && <PetalEffect />}
      {season.season === "summer" && <LightEffect />}
      {season.season === "autumn" && <LeafEffect />}
    </div>
  );
}
