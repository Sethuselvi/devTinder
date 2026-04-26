const express = require('express')
const paymentRouter = express.Router();
const {userAuth} = require('../middlewares/auth')
const razorpayInstance = require('../utils/razorpay')
const Payment = require('../models/payment')
const User = require('../models/user')
const {membershipAmount} = require('../utils/constants');
const payment = require('../models/payment');
const {validateWebhookSignature} = require('razorpay/dist/utils/razorpay-utils');
paymentRouter.post('/payment/create',userAuth,async(req,res)=>{
    try{
      const {membershipType} = req.body;
      const {firstName,lastName,emailId} = req.user;
      const order = await razorpayInstance.orders.create({
        amount: membershipAmount[membershipType] * 100,  // Amount is in currency subunits(paise in this case)
        currency: "INR",
        receipt: "receipt#1",
        notes:{
           firstName,
           lastName,
           emailId,
           membershipType
        }
      })
      //Save to database
      console.log(order);

      const payment = new Payment({
        userId:req.user._id,
        orderId:order.id,
        status:order.status,
        amount:order.amount,
        currency:order.currency,
        receipt:order.receipt,
        notes:order.notes,
        
      })
      const savedPayment = await payment.save()

      //Return back my order details to frontend
      // res.json({order});
      res.json({...savedPayment.toJSON(),keyId:process.env.RAZORPAY_KEY_ID});
    }
    catch(err){
        res.status(400).send("Error:" + err.message)
    }

})

paymentRouter.post('/payment/webhook',async (req,res)=>{
  try{
    console.log('Webhook called');
    const webHooksignature = req.get("X-Razorpay-Signature");//We can also use request.header("X-Razorpay-Signature")
    console.log('webHookSignature',webHooksignature)
    const isWebhookValid = validateWebhookSignature(
      JSON.stringify(req.body),
      webHooksignature,
      process.env.RAZORPAY_WEBHOOK_SECRET
    )
    if(!isWebhookValid){
      return res.status(400).send({msg:"Webhook signature is Invalid"})
    }

    //Update payment status in DB
    const paymentDetails = req.body.payload.payment.entity;
    const payment = await Payment.findOne({orderId:paymentDetails.order_id})
    payment.status = paymentDetails.status;
    await payment.save();

    const user = await User.findOne({_id:payment.userId})
    user.isPremium = true;
    user.membership = paymentDetails.notes.membershipType;
    await user.save();
    //Update user as premium

    //if(req.body.event === "payment.captured"){}

    //if(req.body.event === "payment.failed"){}
    //return success response to razorpay

    return res.status(200).send({msg:"Webhook received successfully"})


  }catch(err){
    return res.status(500).send("Error:" + err.message)
  }
})
paymentRouter.get('/premium/verify',userAuth,async(req,res)=>{
  const user = req.user.toJSON(); 
  if(user.isPremium){
    return res.json({isPremium:true})
  }
  return res.json({isPremium:false})
})
module.exports = paymentRouter;
