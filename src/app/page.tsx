import { connection } from "next/server";

import { isDemoPagesEnabled } from "./DemoPagesEnabled";
import { DemoHome } from "./DemoHome";
import { MinimalHome } from "./MinimalHome";

const Home = async () => {
  // Reads the env var per request so a deployment can toggle it without rebuilding
  await connection();

  return isDemoPagesEnabled() ? <DemoHome /> : <MinimalHome />;
};

export default Home;
