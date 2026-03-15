import mongoose from "mongoose";
import { DB_URI } from "../../config/config.service.js";

export async function dbConnection() {
  try {
    await mongoose.connect(DB_URI);
    console.log("Connected!");
  } catch (error) {
    console.log("failed to connect", { error });
  }
}
