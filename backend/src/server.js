import express from "express";
import cors from "cors";
import templatesRouter from "./routes/templates.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/templates", templatesRouter);

app.get("/api/health", (_, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`✓ Backend läuft auf http://localhost:${PORT}`);
});
