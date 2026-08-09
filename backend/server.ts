import dotenv from "dotenv";

dotenv.config();

import app from "./app";
import { connectDatabase } from "./config/database";

async function start() {

    await connectDatabase();

    const PORT = process.env.PORT ?? 3000;

    app.listen(PORT, () => {
        console.log(`Running on port ${PORT}`);
    });

}

start();