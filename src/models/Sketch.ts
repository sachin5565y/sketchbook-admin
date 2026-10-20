
import mongoose, { Schema, type Model } from "mongoose";

export type SketchStatus = "draft" | "published";

export interface ISketch {
  title: string;
  slug: string;
  description: string;
  category: string;
  status: SketchStatus;
  imageUrl: string;
  imagePublicId: string;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SketchSchema = new Schema<ISketch>(
  {
    title: {
      type: String,
      required: [true, "Sketch title is required."],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      maxlength: 120,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: "Studies",
      maxlength: 60,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },
    imageUrl: {
      type: String,
      default: "",
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: "",
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Sketch: Model<ISketch> =
  (mongoose.models.Sketch as Model<ISketch> | undefined) ??
  mongoose.model<ISketch>("Sketch", SketchSchema);

export default Sketch;
