import app from "./app";
import { env } from "./config/env";

const port = env.SERVER_PORT;

app.listen(port, () => {
  console.log(`[SGI Server] Rodando em http://localhost:${port}`);
  console.log(`[SGI Server] Ambiente: ${env.NODE_ENV}`);
});