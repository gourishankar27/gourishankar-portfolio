import { start } from "./server";
start()
  .then(() => console.log("Studio listening on loopback"))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
