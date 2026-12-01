import mongoose from "mongoose";

const singerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  imageUrl: {
    type: String,
    required: true,
  },
}, { timestamps: true });

// one singer per name, ignoring case ("arijit singh" == "Arijit Singh")
singerSchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

export const Singer = mongoose.model("Singer", singerSchema);
