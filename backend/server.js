import "dotenv/config";
import {warmup} from "./src/services/clip.service.js"
import app from "./src/app.js";


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`)
    warmup().catch((e) => console.error("WARMUP FAILED:", e));
})

setInterval(() => console.log("MEM:", Math.round(process.memoryUsage().rss / 1024 / 1024), "MB"), 10000);