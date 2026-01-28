import cron from 'node-cron';
import { fetchTweetsForHandles } from './tweetFetcher.js';
import { getConfig } from './configService.js';

let scheduledTask = null;

/**
 * Start the scheduler for automatic tweet fetching
 */
export const startScheduler = async () => {
  // Stop existing scheduler if running
  if (scheduledTask) {
    scheduledTask.stop();
  }
  
  const config = await getConfig();
  const hours = config.refreshInterval?.hours || 1;
  const minutes = config.refreshInterval?.minutes || 0;
  
  // Convert to cron expression
  // Runs every X hours and Y minutes
  let cronExpression;
  
  if (hours === 1 && minutes === 0) {
    // Every hour at minute 0
    cronExpression = '0 * * * *';
  } else if (hours > 0 && minutes === 0) {
    // Every X hours
    cronExpression = `0 */${hours} * * *`;
  } else {
    // Custom interval (every X hours Y minutes)
    // For simplicity, we'll use minutes-based interval
    const totalMinutes = hours * 60 + minutes;
    cronExpression = `*/${totalMinutes} * * * *`;
  }
  
  console.log(`⏰ Scheduling tweet refresh: ${cronExpression} (every ${hours}h ${minutes}m)`);
  
  scheduledTask = cron.schedule(cronExpression, async () => {
    console.log('🔄 Scheduled tweet refresh started...');
    try {
      await fetchTweetsForHandles();
      console.log('✅ Scheduled refresh completed');
    } catch (error) {
      console.error('❌ Scheduled refresh error:', error.message);
    }
  }, {
    scheduled: true,
    timezone: 'UTC',
  });
  
  return scheduledTask;
};

/**
 * Stop the scheduler
 */
export const stopScheduler = () => {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
    console.log('⏸️  Scheduler stopped');
  }
};

/**
 * Manually trigger refresh
 */
export const triggerRefresh = async () => {
  console.log('🔄 Manual refresh triggered...');
  try {
    const result = await fetchTweetsForHandles();
    console.log('✅ Manual refresh completed');
    return result;
  } catch (error) {
    console.error('❌ Manual refresh error:', error.message);
    throw error;
  }
};
