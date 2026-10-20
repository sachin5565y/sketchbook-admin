
import mongoose, { Schema, Model, Document } from "mongoose";

export interface ISiteSettings extends Document {
  appearance: {
    brandName: string;
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    headingFont: string;
    bodyFont: string;
    contentWidth: string;
    cornerStyle: string;
    showAnnouncementBar: boolean;
    showFeaturedSketches: boolean;
    showCollections: boolean;
    showAboutSection: boolean;
    showNewsletter: boolean;
    showHeader: boolean;
    showFooter: boolean;
  };
  general: {
    siteName: string;
    tagline: string;
    siteUrl: string;
    language: string;
    timezone: string;
  };
  navigation: Array<{
    label: string;
    url: string;
    enabled: boolean;
  }>;
  contact: {
    email: string;
    phone: string;
    address: string;
    instagram: string;
    pinterest: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
    ogImage: string;
  };
  footer: {
    copyright: string;
    text: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    appearance: {
      brandName: { type: String, default: "Sketchbook" },
      primaryColor: { type: String, default: "#294536" },
      accentColor: { type: String, default: "#BC7656" },
      backgroundColor: { type: String, default: "#F7F5EF" },
      textColor: { type: String, default: "#24382E" },
      headingFont: { type: String, default: "Cormorant Garamond" },
      bodyFont: { type: String, default: "DM Sans" },
      contentWidth: { type: String, default: "Wide" },
      cornerStyle: { type: String, default: "Rounded" },
      showAnnouncementBar: { type: Boolean, default: false },
      showFeaturedSketches: { type: Boolean, default: true },
      showCollections: { type: Boolean, default: true },
      showAboutSection: { type: Boolean, default: true },
      showNewsletter: { type: Boolean, default: false },
      showHeader: { type: Boolean, default: true },
      showFooter: { type: Boolean, default: true },
    },

    general: {
      siteName: { type: String, default: "Sketchbook" },
      tagline: { type: String, default: "" },
      siteUrl: { type: String, default: "" },
      language: { type: String, default: "en" },
      timezone: { type: String, default: "Asia/Kolkata" },
    },

    navigation: [
      {
        label: { type: String, default: "" },
        url: { type: String, default: "" },
        enabled: { type: Boolean, default: true },
      },
    ],

    contact: {
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      address: { type: String, default: "" },
      instagram: { type: String, default: "" },
      pinterest: { type: String, default: "" },
    },

    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      keywords: { type: String, default: "" },
      ogImage: { type: String, default: "" },
    },

    footer: {
      copyright: { type: String, default: "" },
      text: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);

export default SiteSettings;
