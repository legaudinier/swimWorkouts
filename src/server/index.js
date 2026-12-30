import express from "express";
import cors from "cors";
import { existsSync } from "fs";
import path from "path";
import XLSX from "xlsx";

const app = express();
// 1. Use Render's dynamic PORT environment variable
const PORT = process.env.PORT || 3001;

// 2. Use an environment variable for the file path (helpful if you add a Render Disk later)
const FILE_PATH = process.env.DATA_FILE_PATH || path.resolve("./savedSwims.xlsx");

// 3. Configure CORS (restrict to your frontend URL in production via env var)
app.use(cors({
  origin: process.env.FRONTEND_URL || "*"
}));
app.use(express.json());

// Helper function to read rows from Excel safely
function readRawRows() {
  if (!existsSync(FILE_PATH)) {
    console.log(`File not found at ${FILE_PATH}, returning empty array.`);
    return [];
  }
  const workbook = XLSX.readFile(FILE_PATH);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json(sheet);
}

app.get("/api/workouts", (req, res) => {
  try {
    const rows = readRawRows();
    const rowsData = rows.map((row) => ({
      id: row.id,
      type: row.type,
      yardage: row.yardage,
      interval: row.interval,
      warmUp: row.warmUp,
      coolDown: row.coolDown,
      mainSetDetails: {
        rounds: row.rounds,
        mainSetYardage: row.mainSetYardage,
        maxDistance: row.maxDistance,
        intervalTime: row.intervalTime,
        errorMessage: false,
        totalDistance: row.totalDistance,
        sprintRounds: row.sprintRounds,
        sprintDistance: row.sprintDistance,
        easyDistance: row.easyDistance,
        kickDistance: row.kickDistance,
        kickRounds: row.kickRounds,
        pullDistance: row.pullDistance,
        pullRounds: row.pullRounds,
        drillDistance: row.drillDistance,
        drillRounds: row.drillRounds,
        drills: row.drills,
        breathDistance: row.breathDistance,
        breathRounds: row.breathRounds,
        breathWorkoutPattern: row.breathWorkoutPattern,
        breathWorkPatternText: row.breathWorkPatternText
      },
      workoutDetails: row.workoutDetails,
      createdAt: row.createdAt
    }));

    // Always send a JSON response so the request doesn't hang
    res.json({ savedSwims: rowsData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/addWorkout", (req, res) => {
  try {
    // Use optional chaining (?.) so missing nested properties don't crash the server
    const { workoutType, yardage, interval, workoutDetails = {} } = req.body;
    const mainSet = workoutDetails.mainSetDetails || {};

    const swimArray = readRawRows();

    const newSwim = {
      id: Date.now(),
      type: workoutType,
      yardage,
      interval,
      mainSetYardage: workoutDetails.mainSetYardage,
      warmUp: workoutDetails.warmUp,
      coolDown: workoutDetails.coolDown,
      rounds: mainSet.rounds,
      maxDistance: mainSet.maxDistance,
      intervalTime: mainSet.intervalTime,
      totalDistance: mainSet.totalDistance,
      sprintRounds: mainSet.sprintRounds,
      sprintDistance: mainSet.sprintDistance,
      easyDistance: mainSet.easyDistance,
      kickDistance: mainSet.kickDistance,
      kickRounds: mainSet.kickRounds,
      pullDistance: mainSet.pullDistance,
      pullRounds: mainSet.pullRounds,
      drillDistance: mainSet.drillDistance,
      drillRounds: mainSet.drillRounds,
      drills: mainSet.drills,
      breathDistance: mainSet.breathDistance,
      breathRounds: mainSet.breathRounds,
      breathWorkoutPattern: mainSet.breathWorkoutPattern,
      breathWorkPatternText: mainSet.breathWorkPatternText,
      createdAt: new Date().toISOString()
    };

    swimArray.push(newSwim);

    const worksheet = XLSX.utils.json_to_sheet(swimArray);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "todos");
    XLSX.writeFile(workbook, FILE_PATH);

    res.json({ success: true, swim: newSwim });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Bind to 0.0.0.0 so Render's load balancer can route traffic to your app
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
