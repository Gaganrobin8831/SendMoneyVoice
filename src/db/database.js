import mongoose from 'mongoose'
const connectDB = async() => {
try{
    const connectionInstance = await mongoose.connect(process.env.MONGO_URL);
    console.log(`connection run on ${connectionInstance.connection.host}`)
}catch(error){
    console.log(error);
}

}
export default connectDB