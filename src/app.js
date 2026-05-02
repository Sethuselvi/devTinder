const express = require('express');
const app = express();
const connectDB = require('./config/database');

const cookieParser = require('cookie-parser');
const cors = require("cors");

require("dotenv").config();
require("./utils/cronjob")
const http = require('http');
const socket = require('socket.io');
const server = http.createServer(app);
const io =socket(server,{
    cors:{
        origin:"http://localhost:5173",
    },
})
io.on("connection",(socket)=>{
    //Handle events
})
app.use(cookieParser())

app.use(express.json())

app.use(cors({
    //Whitelisting the frontend domain url and setting credentials to true to send jwt to the cookies in frontend
    origin:"http://localhost:5173",
    credentials:true
}))

const authRouter = require('./routes/auth');
const profileRouter = require('./routes/profile');
const requestRouter = require('./routes/request');
const userRouter = require('./routes/user')
const paymentRouter = require('./routes/payment')


app.use("/",authRouter)
app.use("/",profileRouter)
app.use("/",requestRouter)
app.use("/",userRouter)
app.use("/",paymentRouter)

connectDB().then(()=>{
    console.log("Database Connection established...")
    server.listen(process.env.PORT, () => {
    console.log("Server is running on port " + process.env.PORT);
})
}).catch((err)=>{
    console.error("Database connection cannot be established")
})



