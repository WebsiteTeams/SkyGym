import { Schema } from "mongoose";
import { defineModel } from "./_helpers";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/config/constants";

export interface INote {
  text: string;
  author: string;
  createdAt: Date;
}

export interface IEnquiry {
  name: string;
  phone: string;
  email?: string;
  interestedPlan?: string;
  message?: string;
  status: EnquiryStatus;
  source: string;
  notes: INote[];
  ip?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const NoteSchema = new Schema<INote>({
  text: { type: String, required: true },
  author: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const EnquirySchema = new Schema<IEnquiry>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    interestedPlan: String,
    message: String,
    status: { type: String, enum: ENQUIRY_STATUSES, default: "new" },
    source: { type: String, default: "website" },
    notes: { type: [NoteSchema], default: [] },
    ip: { type: String, select: false },
  },
  { timestamps: true },
);
EnquirySchema.index({ status: 1, createdAt: -1 });
EnquirySchema.index({ createdAt: -1 });
EnquirySchema.index({ phone: 1 });

export const Enquiry = defineModel<IEnquiry>("Enquiry", EnquirySchema);
