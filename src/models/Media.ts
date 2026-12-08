import { Schema } from "mongoose";
import { defineModel } from "./_helpers";

/** Uploaded images, stored in MongoDB so uploads persist on any host (incl. serverless). */
export interface IMedia {
  filename: string;
  contentType: string;
  size: number;
  data: Buffer;
  uploadedBy?: string;
}

const MediaSchema = new Schema<IMedia>(
  {
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true, select: false },
    uploadedBy: String,
  },
  { timestamps: true },
);

export const Media = defineModel<IMedia>("Media", MediaSchema);
