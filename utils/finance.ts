import { User, AttendanceLog } from '../types';

/**
 * Calculates regular hours, overtime hours, and total pay
 * based on check-in/out times and user configuration.
 */
export const calculateSessionMetrics = (
  checkIn: Date,
  checkOut: Date,
  user: User
): { regularHours: number; overtimeHours: number; totalPay: number } => {
  const diffMs = checkOut.getTime() - checkIn.getTime();
  const totalHours = diffMs / (1000 * 60 * 60);

  let regularHours = totalHours;
  let overtimeHours = 0;

  // Assuming daily calculation reset. 
  // If the total hours for this single session exceed the daily base, it's OT.
  // NOTE: In a real production app, we would sum up ALL sessions for the day first.
  // For this prototype, we treat the session as the day's work or check against a passed daily total.
  
  if (totalHours > user.baseDailyHours) {
    regularHours = user.baseDailyHours;
    overtimeHours = totalHours - user.baseDailyHours;
  }

  // Sanity check for negative (shouldn't happen with valid dates)
  if (regularHours < 0) regularHours = 0;
  if (overtimeHours < 0) overtimeHours = 0;

  const regularPay = regularHours * user.baseRatePerHour;
  const overtimePay = overtimeHours * user.overtimeRatePerHour;

  return {
    regularHours,
    overtimeHours,
    totalPay: regularPay + overtimePay
  };
};

/**
 * Generates the JSON payload required for N8N automation
 */
export const generateN8nPayload = (log: AttendanceLog, user: User) => {
  return {
    event: "attendance_checkout",
    timestamp: new Date().toISOString(),
    data: {
      userId: user.id,
      userEmail: user.email,
      projectId: log.projectId,
      checkIn: log.checkInTime.toISOString(),
      checkOut: log.checkOutTime?.toISOString(),
      metrics: {
        regularHours: parseFloat(log.regularHours.toFixed(2)),
        overtimeHours: parseFloat(log.overtimeHours.toFixed(2)),
        totalCost: parseFloat(log.totalPay.toFixed(2))
      }
    }
  };
};