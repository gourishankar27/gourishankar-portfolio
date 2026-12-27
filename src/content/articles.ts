import { checkSnapshot } from "./schema";
import snapshot from "./published.json";
import withdrawn from "../../content/withdrawn.json";
export const articles = checkSnapshot(snapshot, withdrawn);
