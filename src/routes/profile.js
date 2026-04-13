const express = require('express');
const profileRouter = express.Router();
const {userAuth} = require('../middlewares/auth')
const {ValidateEditProfileData} = require('../utils/validation');
profileRouter.get('/profile/view', userAuth,async (req,res)=>{
    try{
    
    const user = req.user
     res.send(user)   
    
    }catch(err){
        res.status(400).send("Error:" + err.message)
    }
   
})
profileRouter.patch('/profile/edit',userAuth,async(req,res)=>{
  try{
        if(!ValidateEditProfileData(req)){
            throw new Error("Invalid edit request")
        }
        const loggedInUser = req.user
        console.log(loggedInUser)
        Object.keys(req.body).forEach((key)=>
            loggedInUser[key] = req.body[key])
            await loggedInUser.save()
            console.log(loggedInUser)
            res.send(`${loggedInUser.firstName}'your profile is updated successfully!`)
        
    }
    
  catch(err){
    res.status(400).send("Error:" + err.message)
  }
})
module.exports = profileRouter;