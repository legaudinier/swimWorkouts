import express from "express";
import cors from "cors";
import pg from "pg";
import path from "path";
import { fileURLToPath } from "url";

const { Pool } = pg;
const app = express();
const PORT = Number(process.env.PORT) || 3001;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, "../../dist");

// 1. Configure PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Render requires SSL for external connections; disable for local Postgres if needed
  ssl: process.env.DATABASE_URL?.includes("render.com")
    ? { rejectUnauthorized: false }
    : false,
});

// 2. Ensure the workouts table exists on startup
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS workouts (
        id SERIAL PRIMARY KEY,
        type VARCHAR(50),
        yardage INTEGER,
        interval INTEGER,
        warm_up JSONB,
        cool_down JSONB,
        main_set_details JSONB,
        workout_details JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Workouts table ready");
  } catch (err) {
    console.error("Error initializing database:", err);
  }
};

initDb();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
  })
);
app.use(express.json());

// Helper to map a Postgres row back to the shape your React frontend expects
function formatWorkoutRow(row) {
  const mainSet = row.main_set_details || {};
  return {
    id: row.id,
    type: row.type,
    yardage: row.yardage,
    interval: row.interval,
    warmUp: row.warm_up,
    coolDown: row.cool_down,
    mainSetDetails: {
      rounds: mainSet.rounds,
      mainSetYardage: mainSet.mainSetYardage,
      maxDistance: mainSet.maxDistance,
      intervalTime: mainSet.intervalTime,
      errorMessage: false,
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
    },
    workoutDetails: row.workout_details,
    createdAt: row.created_at,
  };
}

// GET all workouts
app.get("/api/workouts", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM workouts ORDER BY created_at DESC"
    );
    const rowsData = result.rows.map(formatWorkoutRow);
    res.json({ savedSwims: rowsData });
  } catch (err) {
    console.error("Error fetching workouts:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST a new workout
app.post("/api/addWorkout", async (req, res) => {
  try {
    const { workoutType, yardage, interval, workoutDetails = {} } = req.body;
    const mainSet = workoutDetails.mainSetDetails || {};

    // Bundle all mainSet fields into a clean JSON object
    const mainSetPayload = {
      rounds: mainSet.rounds,
      mainSetYardage: workoutDetails.mainSetYardage ?? mainSet.mainSetYardage,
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
    };

    const query = `
      INSERT INTO workouts (
        type, yardage, interval, warm_up, cool_down, main_set_details, workout_details
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    const values = [
      workoutType,
      yardage || null,
      interval || null,
      workoutDetails.warmUp ? JSON.stringify(workoutDetails.warmUp) : null,
      workoutDetails.coolDown ? JSON.stringify(workoutDetails.coolDown) : null,
      JSON.stringify(mainSetPayload),
      JSON.stringify(workoutDetails),
    ];

    const result = await pool.query(query, values);
    const savedSwim = formatWorkoutRow(result.rows[0]);

    res.json({ success: true, swim: savedSwim });
  } catch (err) {
    console.error("Error saving workout:", err);
    res.status(500).json({ error: err.message });
  }
});

// 3. Serve React static files from dist
app.use(express.static(distPath));

// 4. Catch-all route to serve index.html for React frontend routes (Express 5 syntax)
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

// 5. Start listening on the port Render expects
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
