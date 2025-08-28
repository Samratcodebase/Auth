import dotenv from "dotenv";
dotenv.config();
import ConnectToDB from "../Masthering_Auth-Part-1/src/DB/db.js";
import app from "./src/app.js";

const PORT = process.env.PORT || 3000;

ConnectToDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch(() => {
    console.log("Error Connecting DB");
  });
