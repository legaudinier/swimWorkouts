import { useMemo } from 'react';
import { Box, Divider, Stack, Typography } from '@mui/material';
import {
  distanceWorkoutDetails,
  type DistanceWorkoutResult,
} from '../workouts/distanceWorkoutDetails';

export interface DistanceWorkoutProps {
  interval: number;
  workoutDetails: Record<string, any>;
  savedSwim?: boolean;
}

function formatSendOff(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.round(totalSeconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export default function DistanceWorkout({
  interval,
  workoutDetails,
}: DistanceWorkoutProps) {
  const warmUp = Number(workoutDetails?.warmUp ?? 0);
  const coolDown = Number(workoutDetails?.coolDown ?? 0);

  const mainSetDetails: DistanceWorkoutResult | undefined = useMemo(() => {
    if (workoutDetails?.mainSetDetails?.sets) {
      return workoutDetails.mainSetDetails as DistanceWorkoutResult;
    }

    const fallbackYardage =
      workoutDetails?.mainSetYardage ??
      workoutDetails?.mainSetDetails?.mainSetYardage ??
      2600;

    return distanceWorkoutDetails(fallbackYardage, interval);
  }, [workoutDetails, interval]);

  const totalDistance = mainSetDetails?.totalDistance ?? 0;
  const rounds = mainSetDetails?.rounds ?? 1;
  const sets = mainSetDetails?.sets ?? Array.of();
  const totalCalculatedYardage = warmUp + totalDistance + coolDown;

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h6">Distance Workout</Typography>
        <Typography variant="body2">Total: {totalCalculatedYardage}</Typography>
      </Box>

      <Divider />

      <Box>
        <Typography variant="subtitle2">WARM UP</Typography>
        <Typography variant="body1">
          {warmUp}
        </Typography>
      </Box>

      <Box>
        <Typography variant="subtitle2">MAIN SET ({totalDistance} yds)</Typography>

        {mainSetDetails && !mainSetDetails.errorMessage ? (
          <>
            {rounds > 1 && (
              <Typography variant="body1">
                {rounds} {rounds === 1 ? 'Round' : 'Rounds'} of:
              </Typography>
            )}

            {sets.map((set, idx) => (
              <Typography key={`${set.distance}-${idx}`} variant="body1">
                {set.reps > 1 ? `${set.reps} x ` : ''}
                {set.distance} @ {formatSendOff(set.intervalTime)}
              </Typography>
            ))}

            <Typography variant="body2">
              Interval: {formatSendOff(interval)} / 100.
            </Typography>
          </>
        ) : (
          <Typography variant="body1" color="error">
            The math is not working, please adjust your yardage.
          </Typography>
        )}
      </Box>

      <Box>
        <Typography variant="subtitle2">COOL DOWN</Typography>
        <Typography variant="body1">
          {coolDown} — Easy swim choice
        </Typography>
      </Box>
    </Stack>
  );
}
