import { Schema } from "mongoose";
import { defineModel } from "./_helpers";

/** Editable content for a page (e.g. "home", "about"), stored as a JSON document validated by zod. */
export interface IPage {
  key: string;
  content: Record<string, unknown>;
}

const PageSchema = new Schema<IPage>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    content: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false },
);

export const Page = defineModel<IPage>("Page", PageSchema);
