import express from 'express';
import cors from 'cors';
import mongoose from "mongoose";
const app = express();
import multer from "multer";
import { PDFDocument } from "pdf-lib";
import HashFunction from './HashingFunction.js';
import SignedPdf from './Models/SignedPdf.js';

const upload = multer({ storage: multer.memoryStorage() });
// --- Middlewares ---
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
            // Enable CORS
app.use(express.json());     // Parse JSON request body
app.use(express.urlencoded({ extended: true })); // (optional) To parse form data

// --- Routes ---
app.get("/", (req, res) => {
    console.log('test route')
    res.status(200).json({ Msg: 'Test Route' });
});


app.post("/sign-pdf", upload.single("pdf"), async (req, res) => {
  try {
    const { signature, x, y, page, pdfWidth, pdfHeight, sigWidth, sigHeight } = req.body;

    const pdfBuffer = req.file.buffer;

    // 1️⃣ Hash original PDF
    const originalHash = HashFunction(pdfBuffer);

    const pdfDoc = await PDFDocument.load(pdfBuffer);

    const base64Data = signature.replace(/^data:image\/png;base64,/, "");
    const signatureBytes = Buffer.from(base64Data, "base64");
    const pngImage = await pdfDoc.embedPng(signatureBytes);

    const pages = pdfDoc.getPages();
    const selectedPage = pages[(Number(page) || 1) - 1];
    const { width, height } = selectedPage.getSize();

    const scaleX = width / pdfWidth;
    const scaleY = height / pdfHeight;

    const finalSigW = sigWidth * scaleX;
    const finalSigH = sigHeight * scaleY;

    const finalX = (x / 100) * width;
    const finalY = height - ((y / 100) * height) - finalSigH;

    selectedPage.drawImage(pngImage, {
      x: finalX,
      y: finalY,
      width: finalSigW,
      height: finalSigH
    });

    const outPdf = await pdfDoc.save();

    // 2️⃣ Hash signed PDF
    const signedHash = HashFunction(outPdf);

    // 3️⃣ Store in MongoDB
    await SignedPdf.create({
      originalHash,
      signedHash,
      fileName: req.file.originalname,
      page,
      xPercent: x,
      yPercent: y
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=signed.pdf");
    res.send(Buffer.from(outPdf));

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Signing failed" });
  }
});
async function ConnectToMongo(){
await mongoose.connect("mongodb+srv://abhaykadu203_db_user:nAQ7gY35DcfyKtmU@cluster0.lv2bseh.mongodb.net/").then("connected to mongodb")

}
ConnectToMongo()
// --- Server Start ---
app.listen(8080, () => {
    console.log("App is listening on port 8080");
});

// nAQ7gY35DcfyKtmU
