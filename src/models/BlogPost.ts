import { Schema } from "mongoose";
import { defineModel } from "./_helpers";

export interface IBlogPost {
  title: string;
  slug: string;
  excerpt: string;
  /** Simple markdown-like text: blank-line paragraphs, "## " headings, "- " bullet lists. */
  content: string;
  coverImage?: string;
  category: string;
  author: string;
  readMinutes: number;
  published: boolean;
  publishedAt?: Date;
}

const BlogPostSchema = new Schema<IBlogPost>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImage: String,
    category: { type: String, default: "Training" },
    author: { type: String, default: "SKY Gym Team" },
    readMinutes: { type: Number, default: 4 },
    published: { type: Boolean, default: false },
    publishedAt: Date,
  },
  { timestamps: true },
);
BlogPostSchema.index({ published: 1, publishedAt: -1 });

export const BlogPost = defineModel<IBlogPost>("BlogPost", BlogPostSchema);
