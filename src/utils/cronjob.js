const cron = require('node-cron');
const {subDays,startOfDay,endOfDay} = require('date-fns');
const ConnectionRequestModel = require('../models/connectionRequest')
const sendEmail = require('../utils/sendEmail')
cron.schedule("0 25 12 * * * ",async ()=>{
    //Send Emails to all people who got requests for previous day
    try{
      const yesterday = subDays(new Date(),1);
      const yesterdayStart = startOfDay(yesterday);
        const yesterdayEnd = endOfDay(yesterday);
        const pendingRequests = await  ConnectionRequestModel.find({
            status:"intrested",
            createdAt:{
                $gte:yesterdayStart,
                $lte:yesterdayEnd
            }
        }).populate("fromUserId toUserId")
        const listOfEmails = [
            ... new Set(pendingRequests.map(req=>req.toUserId.emailId))
        ]

        for(const email of listOfEmails){
            try{
                const res = await sendEmail.run(
                    'New Friend Requests pending for ' + email ,'There are so many requests pending,please login to tinderdev.com' ,
                )
                console.log(res)
            }
            catch(err){
                console.err(err)
            }
        }
    }
    catch(err){
        console.err(err)
    }
})