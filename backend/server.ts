import dotenv from "dotenv";

dotenv.config();

import app from "./app";
import { connectDatabase } from "./config/database";

async function start() {

    await connectDatabase();

    app.listen(process.env.PORT, () => {
        console.log(`Running on ${process.env.PORT}`);
    });

}

start();