const mongoose = require('mongoose');
//Mongoose.connect returns a promise

const connectDb = async () =>{
    //Mongoose.connect returns a promise
await mongoose.connect(process.env.DB_CONNECTION_SECRET)

}
module.exports=  connectDb;