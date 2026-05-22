const validator= require('validator');
const ValidateSignupData = (req) =>{
const {firstName,lastName,emailId,password} = req.body;
if(!firstName || !lastName){
    throw new Error("Name is not valid!");
}
else if(!validator.isEmail(emailId)){
    throw new Error("Email is not valid!");
}
else if(!validator.isStrongPassword(password)){
    throw new Error("Password must contain at least 8 characters, one uppercase, one lowercase, one number and one symbo");
}
}

const ValidateEditProfileData = (req) =>{
 const allowedEditFields = ["firstName","lastName","emailId","photoUrl","gender","age","about","skills"]
 const isEditAllowed = Object.keys(req.body).every((field)=>
    allowedEditFields.includes(field))
    return isEditAllowed;
 }

 const ValidateNewPassword = (req)=>
 {
    const {password} = req.body;
    if(!validator.isStrongPassword(password)){
    throw new Error("Password must contain at least 8 characters, one uppercase, one lowercase, one number and one symbo");
}
 }
 
module.exports = {ValidateSignupData,ValidateEditProfileData,ValidateNewPassword}