const {Chat} = require('../models/chat');
const socket = require('socket.io');
const crypto = require('crypto');
const { get } = require('http');
// Function to initialize all sockets
const initializeSocket = (server)=>{
const io =socket(server,{
    cors:{
        origin:"http://localhost:5173",
    },
})
io.on("connection",(socket)=>{
    //Handle events
    socket.on("joinChat",({firstName,lastName,userId,targetUserId})=>{
        const roomId =getSecretRoomId(userId,targetUserId)
        socket.join(roomId)
    })
    socket.on("sendMessage",async ({firstName,lastName, userId, targetUserId,text})=>{
        try{
        // const roomId = [userId,targetUserId].sort().join("_");
        const roomId =getSecretRoomId(userId,targetUserId)
        
            let chat  = await Chat.findOne({participants:{$all:[userId,targetUserId]}})
            if(!chat){
                chat = new Chat({
                    participants:[userId,targetUserId],
                    messages:[],
                })
            }
              chat.messages.push({senderId:userId,text}) 
               await chat.save()
            io.to(roomId).emit("messageReceived",{firstName,lastName,text,  createdAt: new Date()})
        }catch(err){
            console.error("Error saving message:",err)
        }
        
    })
    socket.on("disconnect",()=>{})
})
const getSecretRoomId = (userId,targetUserId) => {
    return crypto.createHash("sha256").update([userId,targetUserId].sort().join("_")).digest("hex")
  }

}
module.exports = initializeSocket;