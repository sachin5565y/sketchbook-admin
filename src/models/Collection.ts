import mongoose, { Schema, type Model, type Types } from "mongoose";

export type CollectionStatus = "draft" | "published";

export interface ICollection {
  title: string;
  slug: string;
  description: string;
  coverImageUrl: string;
  coverImagePublicId: string;
  status: CollectionStatus;
  featured: boolean;
  order: number;
  sketchIds: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const CollectionSchema = new Schema<ICollection>(
  {
    title: {
      type: String,
      required: [true, "Collection title is required."],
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
    coverImageUrl: {
      type: String,
      default: "",
      trim: true,
    },
    coverImagePublicId: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
      min: 0,
    },
    sketchIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Sketch" }],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Collection: Model<ICollection> =
  (mongoose.models.Collection as Model<ICollection> | undefined) ??
  mongoose.model<ICollection>("Collection", CollectionSchema);

export default Collection;
