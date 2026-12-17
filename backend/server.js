import "dotenv/config";
import app from "./src/app.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`server is running on port ${PORT}`);
  try {
    const { warmup } = await import("./src/services/clip.service.js");
    await warmup();
  } catch (e) {
    console.error("WARMUP FAILED:", e);
  }
});

setInterval(
  () => console.log("MEM:", Math.round(process.memoryUsage().rss / 1024 / 1024), "MB"),
  5000
);