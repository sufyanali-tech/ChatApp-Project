import express from "express";
import cors from "cors";
import helmet from "helmet";

import router from "./routes/authRoutes.js";

const app = express();


// Middleware

app.use(express.json());
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

//

app.use("/api/auth", router);

// app.use("/api/auth", authRoutes);


export default app;