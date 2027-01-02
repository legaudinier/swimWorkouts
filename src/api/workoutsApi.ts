export interface SaveWorkoutPayload {
  workoutType: string;
  yardage: number;
  interval: number;
  workoutDetails: Record<string, any>;
}

export async function saveWorkout(payload: SaveWorkoutPayload) {
  const res = await fetch('/api/addWorkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to save workout');
  }

  return res.json();
}