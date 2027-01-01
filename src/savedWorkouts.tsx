import { useState, useEffect } from 'react'
import Button from "@mui/material/Button";
import DistanceWorkout from './workouts/distanceWorkout';
import SprintWorkout from "./workouts/sprintWorkout";
import ThresholdWorkout from './workouts/thresholdWorkout';
import EasyWorkout from './workouts/easyWorkout';
import { Box, Typography } from "@mui/material";

const SavedWorkout = () => {
  const [savedWorkouts, setSavedWorkouts] = useState<any>({}); // THIS NEEDS A TYPE
  const [currentSavedSwim, setCurrentSavedSwim] = useState<number>(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchSwims = async () => {
      try {
        const response = await fetch('/api/workouts');
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }
        const data = await response.json();
        setSavedWorkouts(data);
      } catch (err) {
        console.error('Failed to fetch saved swims:', err);
      } finally {
        setLoading(true);
      }
    };

    fetchSwims();
  }, []);

  const swims = savedWorkouts?.savedSwims || [];
  const activeSwim = swims[currentSavedSwim];

  if (!loading) {
    return <Typography sx={{ padding: '20px', textAlign: 'center' }}>Loading saved workouts...</Typography>;
  }

  if (swims.length === 0) {
    return <Typography sx={{ padding: '20px', textAlign: 'center' }}>No saved workouts yet.</Typography>;
  }

  return (
    <Box sx={{
      '& .MuiOutlinedInput-root': {
        marginBottom: '10px'
      },
      '& .MuiFormGroup-root': {
        flexDirection: 'row',
        marginBottom: '20px'
      }
    }}>
      <Box>
        <Box sx={{
          textAlign: 'center',
          marginTop: '20px',
          marginBottom: '20px'
        }}>
        </Box>
        <Box>
          <Box>
            <Box sx={{
              paddingTop: '20px',
            }}>
              <Box sx={{ height: '490px' }}>
                {
                  activeSwim?.type === 'distance' ? (
                    <DistanceWorkout
                      interval={activeSwim.interval}
                      workoutDetails={activeSwim}
                      savedSwim={true}
                    />)
                    :
                    activeSwim?.type === 'easy' ? (
                      <EasyWorkout
                        workoutDetails={activeSwim}
                        savedSwim={true}
                      />) :
                      activeSwim?.type === 'sprint' ?
                        (<SprintWorkout
                          interval={activeSwim.interval}
                          workoutDetails={activeSwim}
                          savedSwim={true}
                        />) : activeSwim?.type === 'threshold'
                        && (<ThresholdWorkout
                          yardage={activeSwim.yardage}
                          interval={activeSwim.interval}
                          workoutDetails={activeSwim}
                          savedSwim={true}
                        />)}
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Button variant="outlined"
                  sx={{
                    backgroundColor: 'white',
                    color: '#7d34eb',
                    width: '200px',
                    fontSize: '12px'
                  }}
                  onClick={() => setCurrentSavedSwim(
                    currentSavedSwim !== 0 ?
                      currentSavedSwim - 1 : swims.length - 1
                  )}>
                  Past</Button>
                <Box><Typography>Saved Workout #{currentSavedSwim + 1}</Typography></Box>
                <Button variant="outlined"
                  sx={{
                    backgroundColor: 'white',
                    color: '#7d34eb',
                    width: '200px',
                    fontSize: '12px'
                  }}
                  onClick={() => setCurrentSavedSwim(
                    swims.length - 1 !== currentSavedSwim ?
                      currentSavedSwim + 1 : 0
                  )}>
                  Next</Button>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default SavedWorkout