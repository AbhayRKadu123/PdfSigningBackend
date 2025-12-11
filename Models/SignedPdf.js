import mongoose from "mongoose";

const SignedPdfSchema = new mongoose.Schema({
  originalHash: String,
  signedHash: String,
  fileName: String,
  page: Number,
  xPercent: Number,
  yPercent: Number,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("SignedPdf", SignedPdfSchema);
