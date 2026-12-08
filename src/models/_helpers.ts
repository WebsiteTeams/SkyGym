import mongoose, { type Model, type Schema } from "mongoose";

/** Re-uses a compiled model across hot reloads instead of recompiling it. */
export function defineModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}
