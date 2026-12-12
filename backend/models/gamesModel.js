import mongoose from "mongoose";
import { GAME_CATEGORIES } from "../../shared/gameCategories.mjs";
import { isValidVideoUrl, VIDEO_URL_ERROR } from "../../shared/videoUrls.mjs";

const gameSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: GAME_CATEGORIES,
    },
    materials: {
      type: String,
      required: true,
      trim: true,
    },
    explanation: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: false,
      trim: true,
    },
    video: {
      type: String,
      validate: { validator: isValidVideoUrl, message: VIDEO_URL_ERROR },
      required: false,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true }
);

gameSchema.index({ createdAt: -1 });

const gamesModel =
  mongoose.models.game || mongoose.model("game", gameSchema);

export default gamesModel;
