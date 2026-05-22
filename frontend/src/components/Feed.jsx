import {useEffect} from 'react'
import axios from 'axios'
import {BASE_URL} from '../utils/constants'
import { addFeed } from '../utils/feedSlice'
import {useDispatch,useSelector} from 'react-redux'
import UserCard from './UserCard'
const Feed = () => {
   const dispatch = useDispatch();
   //Reading feed
    const feed = useSelector((store)=>store.feed)
  const getFeed = async ()=>{
    
    if(feed) return
    try{
    const res = await axios.get(BASE_URL + "/feed",{withCredentials:true});

    //Using feed slice
    dispatch(addFeed(res?.data?.users))
    }catch(err){
    console.error(err);
    }    
  }
  useEffect(()=>{
    getFeed();
  },[])
  if(!feed) return;
  if(feed.length==0) return(<h1>No new Users found!</h1>)
  return (
    feed &&
    (<div className="flex justify-center my-10"><UserCard user={feed[0]}/></div>)
  )
}

export default Feed