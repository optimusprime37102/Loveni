// Background tasks must load before the router so they exist when the OS wakes
// a killed app (silent push) or runs the periodic WorkManager / BGTask job.
import './src/widgets/tasks/registerBackgroundTasks';
import 'expo-router/entry';
