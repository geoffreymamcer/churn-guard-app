import React, { useState } from "react";
import axios from "axios";

// 1. Define the shape of the data coming from Python -> Node -> Here
// Update this interface later if your Python response structure changes
interface AnalysisResult {
  message: string;
  row_count: number;
  // Add other keys here later (e.g., churn_rate: number)
}

function App() {
  // 2. State with Types
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 3. Handle File Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError(null); // Clear previous errors
    }
  };

  // 4. Handle Upload
  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    // 'file' must match upload.single('file') in Node
    formData.append("file", file);

    try {
      // Point to NODE server (Port 5000), not Python
      const response = await axios.post<AnalysisResult>(
        "http://localhost:5000/api/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // TypeScript knows 'response.data' matches 'AnalysisResult' interface
      setData(response.data);
      console.log("Server Response:", response.data);
    } catch (err: any) {
      console.error(err);
      setError("Upload failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "50px",
        fontFamily: "sans-serif",
        maxWidth: "600px",
        margin: "0 auto",
      }}
    >
      <h1>ChurnGuard MVP</h1>

      {/* File Input Section */}
      <div
        style={{
          marginBottom: "20px",
          border: "1px dashed #ccc",
          padding: "20px",
        }}
      >
        <input type="file" accept=".csv" onChange={handleFileChange} />
        <div style={{ marginTop: "10px" }}>
          <button
            onClick={handleUpload}
            disabled={loading || !file}
            style={{ padding: "10px 20px", cursor: "pointer" }}
          >
            {loading ? "Processing..." : "Upload & Analyze"}
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ color: "red", marginBottom: "20px" }}>⚠️ {error}</div>
      )}

      {/* Result Display */}
      {data && (
        <div
          style={{
            background: "#f0f9ff",
            padding: "20px",
            borderRadius: "8px",
          }}
        >
          <h3>Analysis Results</h3>
          <p>
            <strong>Message:</strong> {data.message}
          </p>
          <p>
            <strong>Rows Processed:</strong> {data.row_count}
          </p>

          {/* Raw Dump for Debugging */}
          <details style={{ marginTop: "10px" }}>
            <summary>View Raw JSON</summary>
            <pre>{JSON.stringify(data, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}

export default App;
