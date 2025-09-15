import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
    {
    username:{
        type:String,
        required:false,
        trim:true,
        unique:true,
        sparse:true,
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
    },
    password:{
        type:String,
        required:false,
    },
    googleId:{
        type:String,
        required:false,
        unique:true,
        sparse:true,
    },
    avatar:{
        type:String,
        required:false,
    },   
},

 {
    timestamps:true,
 }

);


//HashPassword
//Prevents re-hashing the password every time the document is saved.// Only hash the password if it has been modified or is new


userSchema.pre("save" , async function(next){
    if(!this.isModified("password")) return next();

    // else hash the password
    const salt = await bcrypt.genSalt(10);
    this.password=await bcrypt.hash(this.password,salt)
    next();
})

//check the password
userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password,this.password);
}


export const User = mongoose.model("User", userSchema);