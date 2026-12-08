import { Schema } from "mongoose";
import { defineModel } from "./_helpers";

export interface ITrainer {
  name: string;
  specialisation: string;
  experience?: string;
  qualifications: string[];
  bio?: string;
  image?: string;
  instagram?: string;
  active: boolean;
  order: number;
}

const TrainerSchema = new Schema<ITrainer>(
  {
    name: { type: String, required: true, trim: true },
    specialisation: { type: String, required: true, trim: true },
    experience: String,
    qualifications: { type: [String], default: [] },
    bio: String,
    image: String,
    instagram: String,
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
TrainerSchema.index({ active: 1, order: 1 });

export const Trainer = defineModel<ITrainer>("Trainer", TrainerSchema);
