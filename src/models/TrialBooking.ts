import { Schema } from "mongoose";
import { defineModel } from "./_helpers";
import { NoteSchema, type INote } from "./Enquiry";
import { BOOKING_STATUSES, type BookingStatus } from "@/config/constants";

export interface ITrialBooking {
  name: string;
  phone: string;
  email?: string;
  preferredDate: Date;
  preferredTime: string;
  fitnessGoal?: string;
  message?: string;
  status: BookingStatus;
  notes: INote[];
  ip?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TrialBookingSchema = new Schema<ITrialBooking>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    preferredDate: { type: Date, required: true },
    preferredTime: { type: String, required: true },
    fitnessGoal: String,
    message: String,
    status: { type: String, enum: BOOKING_STATUSES, default: "pending" },
    notes: { type: [NoteSchema], default: [] },
    ip: { type: String, select: false },
  },
  { timestamps: true },
);
TrialBookingSchema.index({ status: 1, preferredDate: 1 });
TrialBookingSchema.index({ createdAt: -1 });

export const TrialBooking = defineModel<ITrialBooking>("TrialBooking", TrialBookingSchema);
