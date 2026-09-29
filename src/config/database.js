const mongoose = require('mongoose')

const connectDB = async ()=>{
    await mongoose.connect("mongodb+srv://madhandev005_db_user:B5aA2wVBXUSvMzDm@mernproject11.tch2j4o.mongodb.net/devTinder")
}

module.exports = connectDB