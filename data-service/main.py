from fastapi import FastAPI, UploadFile, File, Form
import pandas as pd
import json
import io

app = FastAPI()

@app.post("/analyze")
async def analyze(file: UploadFile = File(...), mapping: str = Form(...)):
    try:
        # Read file
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        
        # Apply mapping logic (Simplified for testing)
        map_dict = json.loads(mapping)
        # ... (Insert your cleaning/pandas logic here) ...
        
        # For testing, let's just return the shape of the data
        rows = len(df)
        columns = df.shape[1]
        
        return {"message" : "File Recieved Successfully!", "rows": rows, "columns": columns}
        
    except Exception as e:
        return {"error": str(e)}

# Run with: uvicorn main:app --reload --port 8000