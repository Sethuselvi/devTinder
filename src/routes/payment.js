const express = require('express')
const paymentRouter = express.Router();
const {userAuth} = require('../middlewares/auth')
const razorpayInstance = require('../utils/razorpay')
const Payment = require('../models/payment')
const {membershipAmount} = require('../utils/constants')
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
module.exports = paymentRouter;
