import express from "express"
import 'dotenv/config'
import connectDB from "./database/db.js"
import userRoute from "./routes/userRoute.js"
import authRoute from "./routes/authRoute.js"
import chatRoute from "./routes/chatRoute.js"
import cors from 'cors'
import "./config/passport.js"

const app = express()

const PORT = process.env.PORT || 3000

app.use(express.json())
app.use(cors({
    origin:['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
    credentials:true
}))

app.use('/auth', authRoute)
app.use('/user', userRoute)
app.use('/chat', chatRoute)

// http://localhost:8000/user/register


app.listen(PORT,()=>{
    connectDB()
    console.log(`Server is listening at port ${PORT}`);  
})