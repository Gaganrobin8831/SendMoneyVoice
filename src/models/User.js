import mongoose from 'mongoose';
const { Schema } = mongoose;

const userSchema = new Schema({
    name:String,
    email:{
        type:String,
        unique:true,
        required:true
    },
    password:{ 
         type:String,

    },
    userType:{
        type:String,

        enum:['admin','user'],
        default:'user'
    }
    ,
    phone: String,
    voiceEnabled: Boolean,
    token:String,
    Amount:Number
},{timestamps:true})

const User = mongoose.model('User',userSchema);
export default User;