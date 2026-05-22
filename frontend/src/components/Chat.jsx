import { useParams } from 'react-router'
import { useState,useEffect, use } from 'react'
import { createSocketConnection } from '../utils/socket'
import { useSelector } from 'react-redux'
import { BASE_URL } from '../utils/constants'
import axios from 'axios'
const Chat = () => {
  const {targetUserId} = useParams()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const user = useSelector((store)=>store.user)
  const userId = user?._id

  const fetchChatMessages = async ()=>{
    const chat = await axios.get(BASE_URL + "/chat/" + targetUserId,{withCredentials:true})

    const chatMessages = chat?.data?.messages.map((msg)=>{
    const {senderId,text,createdAt} =msg
    return{
      firstName: senderId?.firstName,
      lastName: senderId?.lastName,
      text,
      createdAt
    }
  })
  setMessages(chatMessages)
  }

  useEffect(()=>{
    fetchChatMessages()
  },[])
  
   useEffect(()=>{
    if(!userId || !targetUserId) return;
    const socket = createSocketConnection()
    //As soon as the page loaded,the socket connection is made and joinChat event is emitted
    socket.emit("joinChat", {firstName: user?.firstName, lastName: user?.lastName, userId, targetUserId})
    socket.on("messageReceived", ({firstName,lastName,text,createdAt})=>{
        setMessages((messages)=>[...messages, {firstName,lastName,text,createdAt}])
      })
    return(()=>{
      socket.disconnect();
    })
   },[userId,targetUserId])

const formatMessageDate = (date) => {
   const messageDate = new Date(date)
  const todayDate = new Date();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(todayDate.getDate() - 1);
  console.log(yesterdayDate)
  messageDate.toDateString();
  console.log(messageDate)
  const isToday =
    messageDate.toDateString() === todayDate.toDateString()

  const isYesterday =
    messageDate.toDateString() === yesterdayDate.toDateString()

  return isToday ? "Today" :isYesterday ? "Yesterday" :  messageDate.toLocaleDateString([], {
        day: "numeric",
        month: "long",
        year: "numeric",
      })

}
 

   const sendMessage = ()=>{
     const socket = createSocketConnection()
     socket.emit("sendMessage", {
        firstName: user?.firstName,
        lastName: user?.lastName, 
        userId, 
        targetUserId,
        text: newMessage
      })
      setNewMessage("")
  }

  return (
    <div className="w-3/4 mx-auto border border-cyan-600 m-5 h-[70vh] flex flex-col">
      <h1 className="p-5 border-b border-cyan-600">Chat</h1>
      <div className='flex-1 overflow-scroll p-5'>{
        messages.map((msg,index)=>{
          // return <div key={index}>{msg.text}</div>
              const currentDate =  formatMessageDate(msg.createdAt)
              const previousMessage = messages[index - 1]

              const previousDate = previousMessage && formatMessageDate(previousMessage.createdAt)

              const showDateSeparator =currentDate !== previousDate


          return (
             <div  key={msg._id}>
              {showDateSeparator && (
            <div className="text-center my-4">
              <span className="bg-gray-800 text-white text-xs px-3 py-1 rounded-full">
                {currentDate}
              </span>
            </div>
          )}
             <div className={"chat" + (user.firstName === msg.firstName ? " chat-start" : " chat-end")} key ={index} >
            <div className="chat-header" >
              {`${msg.firstName} ${msg.lastName}`}
              <time className="text-xs opacity-50">
              {new Date(msg.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                })}
            </time>
            </div>
            <div className="chat-bubble" >{msg.text}</div>
          </div> 
          </div>
        )})
        }</div>
      <div className='p-5 border-t border-cyan-600 flex items-center gap-2'>
        <input value ={newMessage} onChange={(e)=>setNewMessage(e.target.value)} className=' flex-1 border border-cyan-500 text-white rounded p-2'></input>
        <button onClick={sendMessage} className="btn btn-secondary">Send</button>
      </div>
    </div>
    
  )
}

export default Chat