
import mongoose, { Document, Model, Schema } from "mongoose";

export interface IMedia extends Document {
  name: string;
  url: string;
  type: string;
  size: number;
  publicId: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
    publicId: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

const Media: Model<IMedia> =
  mongoose.models.Media ||
  mongoose.model<IMedia>("Media", MediaSchema);

export default Media;
