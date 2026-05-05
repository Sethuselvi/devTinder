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
    socket.on("joinChat",({firstName,userId,targetUserId})=>{
        const roomId =getSecretRoomId(userId,targetUserId)
        console.log(firstName+' joined the chat room:' + roomId);
        socket.join(roomId)
    })
    socket.on("sendMessage",({firstName, userId, targetUserId,text})=>{
        // const roomId = [userId,targetUserId].sort().join("_");
        const roomId =getSecretRoomId(userId,targetUserId)
        console.log(firstName + " " + text)
        io.to(roomId).emit("messageReceived",{firstName,text})
    })
    socket.on("disconnect",()=>{})
})
const getSecretRoomId = (userId,targetUserId) => {
    return crypto.createHash("sha256").update([userId,targetUserId].sort().join("_")).digest("hex")
  }

}
module.exports = initializeSocket;