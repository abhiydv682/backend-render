const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
    name: { type: String, required: true,trim:true },
    email: { type: String, unique: true, required: true,trim:true },
    password: { type: String, required: true,trim:true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    file:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'File'
    }],
    sharedFile:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'File'
    }],
    receivedFile:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'File'
    }]
});
module.exports = mongoose.model('User', userSchema);