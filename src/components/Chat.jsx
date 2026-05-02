import { useParams } from 'react-router'
import { useState } from 'react'
const Chat = () => {
  const {targetUserId} = useParams()
  console.log(targetUserId)
  const [messages, setMessages] = useState([{text:'Hi Sethuselvi'}])
  return (
    <div className="w-1/2 mx-auto border border-cyan-600 m-5 h-[70vh] flex flex-col">
      <h1 className="p-5 border-b border-cyan-600">Chat</h1>
      <div className='flex-1 overflow-scroll p-5'>{
        messages.map((msg,index)=>{
          // return <div key={index}>{msg.text}</div>
          return (
             <div className="chat chat-start" key ={index} >
            <div className="chat-header" >
              Arulan
              <time className="text-xs opacity-50">2 hours ago</time>
            </div>
            <div className="chat-bubble" >{msg.text}</div>
            <div className="chat-footer opacity-50">Seen</div>
          </div> 
        )})
        }</div>
      <div className='p-5 border-t border-cyan-600 flex items-center gap-2'>
        <input className=' flex-1 border border-cyan-500 text-white rounded p-2'></input>
        <button className="btn btn-secondary">Send</button>
      </div>
    </div>
    
  )
}

export default Chat