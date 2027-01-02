import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Container,
  FormControl,
  MenuItem,
  Paper,
  Select,
  type SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import DistanceWorkout from './workouts/distanceWorkout';
import SprintWorkout from './workouts/sprintWorkout';
import ThresholdWorkout from './workouts/thresholdWorkout';
import EasyWorkout from './workouts/easyWorkout';
import SavedWorkout from './savedWorkouts';
import AnimatedPool from './animatedPool';
// import ExportToExcel from './exportToExcel';
import { warmUpCoolDownCalculations } from './utilities';
import { saveWorkout } from './api/workoutsApi';

const BRAND_COLOR = '#7d34eb';

function App() {
  const [activeTab, setActiveTab] = useState<'generate' | 'workouts'>('generate');
  const [workoutType, setWorkoutType] = useState('distance');
  const [yardage, setYardage] = useState<number>(4000);
  const [interval, setInterval] = useState<number>(90);
  const [showWorkout, setShowWorkout] = useState(false);
  const [workoutDetails, setWorkoutDetails] = useState<Record<string, any>>({});
  const [generateText, setGenerateText] = useState('Generate');
  const [regenerate, setRegenerate] = useState(false);

  const handleSaveWorkout = async () => {
    try {
      await saveWorkout({ workoutType, yardage, interval, workoutDetails });
      console.log('Workout saved');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save workout');
    }
  };

  const workoutTypeChange = (event: SelectChangeEvent) => {
    setWorkoutType(event.target.value);
  };

  const yardageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(event.target.value);
    setYardage(Number.isNaN(val) ? 0 : val);
  };

  const baseIntervalChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(event.target.value);
    setInterval(Number.isNaN(val) ? 0 : val);
  };

  const decreaseYardage = () => setYardage((prev) => Math.max(0, prev - 50));
  const increaseYardage = () => setYardage((prev) => prev + 50);
  const decreaseInterval = () => setInterval((prev) => Math.max(1, prev - 1));
  const increaseInterval = () => setInterval((prev) => prev + 1);

  const generate = () => {
    setGenerateText('Re-Generate');
    setRegenerate((prev) => !prev);
    setShowWorkout(true);
  };

  useEffect(() => {
    setShowWorkout(false);
    setGenerateText('Generate');
    setRegenerate((prev) => !prev);
  }, [workoutType, yardage, interval]);

  useEffect(() => {
    const percentage = workoutType === 'distance' || workoutType === 'easy' ? 0.35 : 0.5;
    setWorkoutDetails(warmUpCoolDownCalculations(yardage, percentage, workoutType, interval));
  }, [workoutType, yardage, interval, regenerate]);

  return (
    <Container maxWidth="md" sx={{ py: { xs: 2, sm: 4 } }}>
      <Paper
        elevation={2}
        sx={{
          border: `1px solid ${BRAND_COLOR}`,
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            backgroundColor: BRAND_COLOR,
            color: 'white',
            px: { xs: 2, sm: 3 },
            py: 2,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 1.5,
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 600, textAlign: { xs: 'center', sm: 'left' } }}
          >
            Swim Workout Generator
          </Typography>
          <Button
            variant="contained"
            disableElevation
            sx={{
              backgroundColor: 'white',
              color: BRAND_COLOR,
              fontWeight: 600,
              fontSize: '0.8rem',
              '&:hover': { backgroundColor: '#f3ebff' },
            }}
            onClick={() => setActiveTab(activeTab === 'generate' ? 'workouts' : 'generate')}
          >
            {activeTab === 'generate' ? 'Saved Workouts' : 'Generate Workout'}
          </Button>
        </Box>

        {activeTab === 'generate' ? (
          <Stack spacing={3} sx={{ p: { xs: 2, sm: 3 } }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                gap: 2.5,
                alignItems: 'end',
              }}
            >
              <FormControl fullWidth size="small">
                <Typography
                  variant="caption"
                  sx={{ mb: 0.5, fontWeight: 600, color: 'text.secondary' }}
                >
                  Workout Type
                </Typography>
                <Select
                  id="workoutType-select"
                  value={workoutType}
                  onChange={workoutTypeChange}
                >
                  <MenuItem value="distance">Distance</MenuItem>
                  <MenuItem value="sprint">Sprint</MenuItem>
                  <MenuItem value="threshold">Threshold / Pace</MenuItem>
                  <MenuItem value="easy">Easy</MenuItem>
                </Select>
              </FormControl>

              <Box>
                <Typography
                  variant="caption"
                  sx={{ display: 'block', mb: 0.5, fontWeight: 600, color: 'text.secondary' }}
                >
                  Yardage
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'stretch', gap: 1 }}>
                  <Button
                    variant="outlined"
                    onClick={decreaseYardage}
                    aria-label="Decrease yardage"
                    sx={{ minWidth: 44, color: BRAND_COLOR, borderColor: BRAND_COLOR }}
                  >
                    -
                  </Button>
                  <TextField
                    size="small"
                    type="number"
                    id="yardageInput"
                    value={yardage}
                    onChange={yardageChange}
                    inputProps={{ inputMode: 'numeric', style: { textAlign: 'center' } }}
                    fullWidth
                  />
                  <Button
                    variant="outlined"
                    onClick={increaseYardage}
                    aria-label="Increase yardage"
                    sx={{ minWidth: 44, color: BRAND_COLOR, borderColor: BRAND_COLOR }}
                  >
                    +
                  </Button>
                </Box>
              </Box>

              <Box>
                <Typography
                  variant="caption"
                  sx={{ display: 'block', mb: 0.5, fontWeight: 600, color: 'text.secondary' }}
                >
                  Interval (seconds) / 100
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'stretch', gap: 1 }}>
                  <Button
                    variant="outlined"
                    onClick={decreaseInterval}
                    aria-label="Decrease interval"
                    sx={{ minWidth: 44, color: BRAND_COLOR, borderColor: BRAND_COLOR }}
                  >
                    -
                  </Button>
                  <TextField
                    size="small"
                    type="number"
                    id="intervalInput"
                    value={interval}
                    onChange={baseIntervalChange}
                    inputProps={{ inputMode: 'numeric', style: { textAlign: 'center' } }}
                    fullWidth
                  />
                  <Button
                    variant="outlined"
                    onClick={increaseInterval}
                    aria-label="Increase interval"
                    sx={{ minWidth: 44, color: BRAND_COLOR, borderColor: BRAND_COLOR }}
                  >
                    +
                  </Button>
                </Box>
              </Box>
            </Box>

            <Button
              variant="contained"
              size="large"
              disableElevation
              onClick={generate}
              sx={{
                backgroundColor: BRAND_COLOR,
                fontWeight: 600,
                py: 1.25,
                '&:hover': { backgroundColor: '#6724cc' },
              }}
            >
              {generateText}
            </Button>

            <Box
              sx={{
                border: `1px solid ${BRAND_COLOR}`,
                borderRadius: 2,
                p: { xs: 2, sm: 3 },
                minHeight: 220,
                backgroundColor: '#faf8ff',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: showWorkout ? 'flex-start' : 'center',
              }}
            >
              {!showWorkout ? (
                <Typography variant="body2" color="text.secondary" align="center">
                  Select your workout type, yardage, and base interval, then click{' '}
                  <strong>Generate</strong>.
                </Typography>
              ) : workoutType === 'distance' ? (
                <DistanceWorkout interval={interval} workoutDetails={workoutDetails} />
              ) : workoutType === 'easy' ? (
                <EasyWorkout workoutDetails={workoutDetails} />
              ) : workoutType === 'sprint' ? (
                <SprintWorkout interval={interval} workoutDetails={workoutDetails} />
              ) : (
                workoutType === 'threshold' && (
                  <ThresholdWorkout
                    yardage={yardage}
                    interval={interval}
                    workoutDetails={workoutDetails}
                  />
                )
              )}
            </Box>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ '& > *': { flex: 1 } }}
            >
              {/* <ExportToExcel
                workoutType={workoutType}
                interval={interval}
                workoutDetails={workoutDetails}
                disableButton={showWorkout}
              /> */}
              <Button
                variant="outlined"
                onClick={handleSaveWorkout}
                disabled={!showWorkout}
                sx={{
                  color: BRAND_COLOR,
                  borderColor: BRAND_COLOR,
                  fontWeight: 600,
                  '&:hover': { borderColor: '#6724cc', backgroundColor: '#f3ebff' },
                }}
              >
                Save Workout
              </Button>
            </Stack>
          </Stack>
        ) : (
          <Box sx={{ p: { xs: 2, sm: 3 }, minHeight: 500 }}>
            <SavedWorkout />
          </Box>
        )}
      </Paper>

      <Box sx={{ mt: 3 }}>
        <AnimatedPool />
      </Box>
    </Container>
  );
}

export default App;
