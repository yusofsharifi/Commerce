import { createServer } from "./index";

const app = createServer();
const PORT = 3001;

app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
});
