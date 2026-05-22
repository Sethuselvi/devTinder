const mongoose = require('mongoose');
const validator = require('validator');
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const userSchema = new mongoose.Schema({
    firstName:{
        type:String,
        required:true,
        minLength:4,
        maxLength:50
    },
    lastName:{
        type:String,
    },
    emailId:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
        validate:(value)=>{
            if(!validator.isEmail(value)){
                throw new Error('Invalid email added '+ value)
            }
        }
    },
    password:{
        type:String,
        required:true,
         validate:(value)=>{
            if(!validator.isStrongPassword(value)){
                throw new Error('Enter a strong password '+ value)
            }
        }
    },
    age:{
        type:Number,
        min:18,
    },
    gender:{
        type:String,
        validate:(value)=>{
            if(!['male','female','other'].includes(value)){
                throw new Error('Invalid gender value')
            }
        }
    },
    photoUrl:{
        type:String,
        default:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPntiigeefJU5-R5JOHxmIjo2_RHJ9D07DIw&s',
         validate:(value)=>{
            if(!validator.isURL(value)){
                throw new Error('Invalid  phot url '+ value)
            }
        }
    },
    about:{
        type:String,
        default:'This is default about the user'
    },
   skills:{
    type:[String],
   },
   isPremium:{
    type:Boolean,
    default:false
   },
   membershipType:{
    type:String,
    
   }
  

},
{timestamps:true},

)
userSchema.methods.getJWT = function(){
    const user = this
    const token = jwt.sign({_id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'})
    return token
},
userSchema.methods.validatePassword = async function(passwordInputByUser){
    const user =this;
    const passwordHash = user.password
    const isPasswordValid = await bcrypt.compare(passwordInputByUser,passwordHash)
    return isPasswordValid;
}

module.exports = mongoose.model('User',userSchema)