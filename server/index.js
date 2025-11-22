const express = require("express");
const cors = require("cors");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

// 1. Middleware Setup
app.use(cors()); // Allow React (Port 5173) to talk to us
app.use(express.json());

// 2. Setup Multer (The File Receiver)
// This tells Node: "Save incoming files to the 'uploads' folder temporarily"
const upload = multer({ dest: "uploads/" });

// 3. Ensure the uploads folder exists (just in case)
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// 4. THE BRIDGE ROUTE
// We expect a single file named 'file' from the frontend
app.post("/api/upload", upload.single("file"), async (req, res) => {
  // Check if a file was actually uploaded
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const filePath = req.file.path; // Where Multer saved it locally
  console.log(`File received: ${req.file.originalname}, saved to: ${filePath}`);

  try {
    // --- START BRIDGE LOGIC ---

    // A. Prepare the form data to send to Python
    // We cannot just send the file object; we have to create a stream
    const formData = new FormData();
    formData.append("file", fs.createReadStream(filePath));
    formData.append("mapping", JSON.stringify({}));

    // B. Send to Python Microservice (Port 8000)
    // CRITICAL: You MUST pass formData.getHeaders() or Python won't understand it
    const pythonResponse = await axios.post(
      "http://127.0.0.1:8000/analyze",
      formData,
      {
        headers: {
          ...formData.getHeaders(),
        },
      }
    );

    // C. Log success
    console.log("Python response received:", pythonResponse.data);

    // --- END BRIDGE LOGIC ---

    // 5. Cleanup: Delete the temp file from Node to save space
    fs.unlinkSync(filePath);

    // 6. Forward the Python result back to React
    res.json(pythonResponse.data);
  } catch (error) {
    console.error("Error talking to Python:", error.message);

    // If Python fails, we still need to clean up the temp file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(500).json({ error: "Failed to process data" });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Node Bridge running on http://localhost:${PORT}`);
});
