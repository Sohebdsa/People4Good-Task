import express from 'express';
import dotenv from 'dotenv'
import cors from 'cors'

const app = express()
dotenv.config()

const PORT = process.env.PORT || 5542

app.listen(PORT,()=>{
    console.log(`server Started at port ${PORT}`)
})