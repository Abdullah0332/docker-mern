const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

// The model keeps its original name so existing data in the "datas" collection stays readable.
module.exports = mongoose.model("Data", postSchema);
