import dynamic from "next/dynamic";
import type { Demo } from "./catalog";
const Interactive = dynamic(() => import("./Interactive"));
export function Lab({ demo }: { demo: Demo }) {
  return <Interactive demo={demo} />;
}
