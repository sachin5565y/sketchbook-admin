import mongoose, { Schema, type Model } from "mongoose";

export type HomepageSectionKey = "hero" | "intro" | "featured" | "collections" | "contact";

export interface IHomepageSection {
  key: HomepageSectionKey;
  title: string;
  visible: boolean;
  order: number;
}

export interface IHomepageSettings {
  key: string;
  status: "draft" | "published";
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  heroImageUrl: string;
  heroImagePublicId: string;
  introTitle: string;
  introDescription: string;
  featuredTitle: string;
  featuredDescription: string;
  featuredSketchIds: string[];
  sections: IHomepageSection[];
  updatedAt: Date;
  createdAt: Date;
}

const HomepageSectionSchema = new Schema<IHomepageSection>(
  {
    key: { type: String, enum: ["hero", "intro", "featured", "collections", "contact"], required: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    visible: { type: Boolean, default: true },
    order: { type: Number, min: 0, default: 0 },
  },
  { _id: false },
);

const HomepageSettingsSchema = new Schema<IHomepageSettings>(
  {
    key: { type: String, default: "homepage", unique: true, immutable: true },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    heroEyebrow: { type: String, default: "SKETCHBOOK STUDIO", trim: true, maxlength: 100 },
    heroTitle: { type: String, default: "Art that tells a story.", trim: true, maxlength: 160 },
    heroDescription: { type: String, default: "A collection of sketches, studies and little moments captured on paper.", trim: true, maxlength: 600 },
    primaryButtonText: { type: String, default: "Explore the work", trim: true, maxlength: 60 },
    primaryButtonLink: { type: String, default: "/sketches", trim: true, maxlength: 200 },
    heroImageUrl: { type: String, default: "", trim: true },
    heroImagePublicId: { type: String, default: "", trim: true },
    introTitle: { type: String, default: "A practice of noticing.", trim: true, maxlength: 160 },
    introDescription: { type: String, default: "Small observations, quiet studies and everyday inspiration — collected one drawing at a time.", trim: true, maxlength: 1200 },
    featuredTitle: { type: String, default: "Selected works", trim: true, maxlength: 160 },
    featuredDescription: { type: String, default: "A few pieces from the sketchbook, chosen to share with you.", trim: true, maxlength: 600 },
    featuredSketchIds: { type: [String], default: [] },
    sections: {
      type: [HomepageSectionSchema],
      default: [
        { key: "hero", title: "Hero section", visible: true, order: 0 },
        { key: "intro", title: "Introduction", visible: true, order: 1 },
        { key: "featured", title: "Featured artwork", visible: true, order: 2 },
        { key: "collections", title: "Collections", visible: true, order: 3 },
        { key: "contact", title: "Contact callout", visible: true, order: 4 },
      ],
    },
  },
  { timestamps: true, versionKey: false },
);

const HomepageSettings: Model<IHomepageSettings> =
  (mongoose.models.HomepageSettings as Model<IHomepageSettings> | undefined) ??
  mongoose.model<IHomepageSettings>("HomepageSettings", HomepageSettingsSchema);

export default HomepageSettings;
