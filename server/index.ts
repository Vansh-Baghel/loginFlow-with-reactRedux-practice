import express from "express"
import mongoose from "mongoose"
import dotenv from "dotenv"
import routes from "./routes/userRouter";

const app = express()
dotenv.config({ path: "./.env" });

const PORT = process.env.PORT || 8000; 

app.use(express.json()); 
app.use("/", routes);

const mongoDBURL = process.env.MONGODB_URL || "";

console.log("PORT:", PORT);
console.log("MONGO_URI:", mongoDBURL);

mongoose.connect(mongoDBURL)
    .then(() => console.log("Connection Successful"))
    .catch((err: any) => console.error("Connection Error:", err));

app.listen(PORT, () => {
    console.log(`Server started at port ${PORT}`);
});