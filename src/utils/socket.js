const socket = require('socket.io');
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
        const roomId = [userId,targetUserId].sort().join("_");
        console.log(firstName+' joined the chat room:' + roomId);
        socket.join(roomId)
    })
    socket.on("sendMessage",()=>{})
    socket.on("disconnect",()=>{})
})
}
module.exports = initializeSocket;