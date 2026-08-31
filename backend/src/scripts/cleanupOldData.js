const cron = require('node-cron');
const ErrorLog = require('../models/ErrorLog');
const AuditLog = require('../models/AuditLog');

const startCleanupJob = () => {
  // Run daily at 2 AM (system logs & audit archives only - user focus/session data is NEVER deleted)
  cron.schedule('0 2 * * *', async () => {
    console.log('[Cleanup] Starting automated system log cleanup...');
    
    try {
      const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      
      // Delete old error logs
      const deletedErrors = await ErrorLog.deleteMany({
        createdAt: { $lt: ninetyDaysAgo }
      });
      console.log(`  Deleted ${deletedErrors.deletedCount} old error logs`);
      
      // Archive old audit logs
      const archivedAudits = await AuditLog.updateMany(
        { createdAt: { $lt: ninetyDaysAgo }, archived: false },
        { archived: true }
      );
      console.log(`  Archived ${archivedAudits.modifiedCount} old audit logs`);
    } catch (error) {
      console.error('[Cleanup] Error during automated data cleanup:', error);
    }
  });

  console.log('[Cleanup] Daily system error log maintenance scheduled for 2 AM');
};

module.exports = startCleanupJob;
