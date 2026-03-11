import mongoose from 'mongoose';
const { Schema } = mongoose;

const PaySchema = new Schema({
   
    upiId:{ 
         type:String,

    },
   
    Amount:Number,
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
},{timestamps:true})

const Pay = mongoose.model('Pay',PaySchema);
export default Pay;