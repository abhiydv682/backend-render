const mongoose = require('mongoose');
const fileSchema = new mongoose.Schema({
    name: { type: String, required: true,trim:true },
    url: { type: String, required: true,trim:true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    fileType: String,
}, { timestamps: true });
module.exports = mongoose.model('File', fileSchema);