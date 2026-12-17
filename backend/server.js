import "dotenv/config";
import app from "./src/app.js";

const PORT = process.env.PORT || 3000;

process.on("uncaughtException", (err) => console.error("UNCAUGHT EXCEPTION:", err));
process.on("unhandledRejection", (reason) => console.error("UNHANDLED REJECTION:", reason));

app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
});

setInterval(
  () => console.log("MEM:", Math.round(process.memoryUsage().rss / 1024 / 1024), "MB"),
  10000
);