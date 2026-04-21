const express = require('express')
const paymentRouter = express.Router();
const {userAuth} = require('../middlewares/auth')
const razorpayInstance = require('../utils/razorpay')
const Payment = require('../models/payment')
paymentRouter.post('/payment/create',userAuth,async(req,res)=>{
    try{
      const order = await razorpayInstance.orders.create({
        amount: 70000,  // Amount is in 700 rs. // Amount is in currency subunits(paise in this case)
        currency: "INR",
        receipt: "receipt#1",
        notes:{
           firstName:"value1",
           lastName:"value2",
           membershipType:"silver"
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
      res.json({...savedPayment.toJSON()});
    }
    catch(err){
        res.status(400).send("Error:" + err.message)
    }

})
module.exports = paymentRouter;
