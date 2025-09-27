const express = require("express");
const cookieParser = require("cookie-parser");
const { connectDB } = require("./config/database.js");
const  authRouter = require("./routes/auth.js");
const  profileRouter = require("./routes/profile.js");
const  requestRouter = require("./routes/request.js");
const  userRouter = require("./routes/user.js");

const app = express();

//Middleware -> ("/", ()) means it will work for all the routes
app.use(express.json());
app.use(cookieParser());
app.use(authRouter);
app.use(profileRouter);
app.use(requestRouter);
app.use(userRouter);

connectDB()
  .then(() => {
    app.listen(3000, () => {
      console.log("Server successfully listening on PORT 3000");
    });
  })
  .catch((err) => {
    console.log(err);
  });
