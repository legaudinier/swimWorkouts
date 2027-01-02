import { useMemo } from 'react';
import { Box, Chip, Divider, Stack, Typography } from '@mui/material';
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
  savedSwim,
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
    <Stack spacing={2.5} sx={{ p: 2.5 }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            color: !savedSwim ? '#7d34eb' : 'inherit',
          }}
        >
          Distance Workout
        </Typography>
        <Chip
          label={`Total: ${totalCalculatedYardage} yds`}
          size="small"
          sx={{
            backgroundColor: '#ede2ff',
            color: '#5b1eb8',
            fontWeight: 600,
          }}
        />
      </Box>

      <Divider />

      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
          WARM UP
        </Typography>
        <Typography variant="body1">
          {warmUp} yds — Easy swim / drill / kick mix
        </Typography>
      </Box>

      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
          MAIN SET ({totalDistance} yds)
        </Typography>

        {mainSetDetails && !mainSetDetails.errorMessage ? (
          <>
            {rounds > 1 && (
              <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>
                {rounds} {rounds === 1 ? 'Round' : 'Rounds'} of:
              </Typography>
            )}

            <Stack
              direction="row"
              flexWrap="wrap"
              useFlexGap
              spacing={1}
              sx={{ mt: 1, mb: 1 }}
            >
              {sets.map((set, idx) => (
                <Chip
                  key={`${set.distance}-${idx}`}
                  label={`${set.reps > 1 ? `${set.reps} x ` : ''}${set.distance} @ ${formatSendOff(set.intervalTime)}`}
                  variant="outlined"
                  sx={{
                    borderColor: '#7d34eb',
                    color: '#3b1578',
                    fontWeight: 600,
                  }}
                />
              ))}
            </Stack>

            <Typography variant="body2" color="text.secondary">
              Hold steady aerobic pace on base {formatSendOff(interval)} / 100.
            </Typography>
          </>
        ) : (
          <Typography variant="body1" color="error" sx={{ mt: 0.5 }}>
            The math is not working, please adjust your yardage.
          </Typography>
        )}
      </Box>

      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
          COOL DOWN
        </Typography>
        <Typography variant="body1">
          {coolDown} yds — Easy swim choice
        </Typography>
      </Box>
    </Stack>
  );
}
