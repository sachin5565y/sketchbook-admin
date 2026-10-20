import mongoose, { Schema, type Model } from "mongoose";

export interface IAbout {
  pageTitle: string;
  introduction: string;
  description: string;
  image: string;
  imagePublicId: string;
  skills: string[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AboutSchema = new Schema<IAbout>(
  {
    pageTitle: {
      type: String,
      required: [true, "Page title is required."],
      trim: true,
      maxlength: 100,
      default: "About me",
    },
    introduction: {
      type: String,
      required: [true, "Introduction is required."],
      trim: true,
      maxlength: 500,
      default: "",
    },
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      maxlength: 5000,
      default: "",
    },
    image: { type: String, trim: true, default: "", maxlength: 2048 },
    imagePublicId: { type: String, trim: true, default: "", maxlength: 255 },
    skills: {
      type: [{ type: String, trim: true, maxlength: 60 }],
      default: [],
      validate: {
        validator: (value: string[]) => value.length <= 20,
        message: "You can add up to 20 skills.",
      },
    },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

const About: Model<IAbout> =
  (mongoose.models.About as Model<IAbout> | undefined) ??
  mongoose.model<IAbout>("About", AboutSchema);

export default About;
