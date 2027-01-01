import Image from "next/image";
import desktop from "./media/win-home.webp";
import phone from "./media/home.webp";
import s from "./clients.module.css";

export function Clients({ compact = false }: { compact?: boolean }) {
  return (
    <span className={compact ? s.small : s.pair}>
      <Image
        src={desktop}
        className={s.desktop}
        alt={
          compact
            ? ""
            : "ADA for Windows with three conversations and a memory switch"
        }
        loading={compact ? "lazy" : "eager"}
        unoptimized
      />
      <Image
        src={phone}
        className={s.phone}
        alt={
          compact
            ? ""
            : "ADA on Android greets Gourishankar above shortcuts to voice, goals, journal and camera"
        }
        loading={compact ? "lazy" : "eager"}
        unoptimized
      />
    </span>
  );
}
