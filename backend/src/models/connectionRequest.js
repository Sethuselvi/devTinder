const mongoose = require("mongoose")
const connectionRequestSchema = new mongoose.Schema({
    fromUserId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    toUserId:{
        type:mongoose.Schema.Types.ObjectId,
         ref:'User',
        required:true
    },
    status:{
        type:String,
        enum:{
            values:["ignored","intrested","accepted","rejected"],
            message:`{VALUE} is incorrect type`
        }
    }
},{timestamps:true})
connectionRequestSchema.pre("save",async function(){
    const connectionRequest = this;
    //Check if the fromUserId is same as toUserId
    if(connectionRequest.fromUserId.equals(connectionRequest.toUserId)){
        throw  new Error ("Cannot send connection request to yourself") 
    }
    
})

const ConnectionRequestModel = new mongoose.model("ConnectionRequest",connectionRequestSchema)
module.exports = ConnectionRequestModel;