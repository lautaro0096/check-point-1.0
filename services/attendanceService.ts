import { User, Project, AttendanceLog, PunctualityStatus } from '../types';

export const attendanceService = {
    calculateAttendance: (
        checkInTime: Date,
        checkOutTime: Date,
        user: User,
        project: Project
    ): Partial<AttendanceLog> => {
        const durationMs = checkOutTime.getTime() - checkInTime.getTime();
        const durationHours = durationMs / (1000 * 60 * 60);
        const breakHours = (project.breakTimeMinutes || 0) / 60;
        const netDurationHours = Math.max(0, durationHours - breakHours);

        // Basic calculation logic
        const regularHours = Math.min(netDurationHours, user.baseDailyHours || 8);
        const overtimeHours = Math.max(0, netDurationHours - (user.baseDailyHours || 8));

        const totalPay = (regularHours * user.baseRatePerHour) + (overtimeHours * user.overtimeRatePerHour);

        // Punctuality logic
        let punctualityStatus = PunctualityStatus.ON_TIME;
        let checkInDiffMinutes = 0;

        if (project.dailyStartTime) {
            const [startHours, startMinutes] = project.dailyStartTime.split(':').map(Number);
            const scheduledStart = new Date(checkInTime);
            scheduledStart.setHours(startHours, startMinutes, 0, 0);

            const diffMs = checkInTime.getTime() - scheduledStart.getTime();
            checkInDiffMinutes = Math.round(diffMs / (1000 * 60));

            if (checkInDiffMinutes > 5) {
                punctualityStatus = PunctualityStatus.LATE;
            } else if (checkInDiffMinutes < -5) {
                punctualityStatus = PunctualityStatus.EARLY;
            }
        }

        return {
            regularHours: Number(regularHours.toFixed(2)),
            overtimeHours: Number(overtimeHours.toFixed(2)),
            totalPay: Number(totalPay.toFixed(2)),
            appliedBaseRate: user.baseRatePerHour,
            appliedOvertimeRate: user.overtimeRatePerHour,
            punctualityStatus,
            checkInDiffMinutes
        };
    },

    // Add more methods as needed, e.g., for reporting or validation
};
