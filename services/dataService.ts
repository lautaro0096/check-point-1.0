import { supabase } from './supabase';
import { Project, AttendanceLog, User, BusinessConfig } from '../types';

export const dataService = {
    // --- PROJECTS ---
    async getProjects(companyId: string): Promise<Project[]> {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('company_id', companyId);

        if (error) throw error;
        return data || [];
    },

    async createProject(project: Partial<Project>, companyId: string) {
        const { data, error } = await supabase
            .from('projects')
            .insert([{ ...project, company_id: companyId }])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateProject(id: string, updates: Partial<Project>) {
        const { data, error } = await supabase
            .from('projects')
            .update(updates)
            .eq('id', id);

        if (error) throw error;
        return data;
    },

    // --- EMPLOYEES / USERS ---
    async getEmployees(companyId: string): Promise<User[]> {
        const { data, error } = await supabase
            .from('employees')
            .select('*')
            .eq('company_id', companyId);

        if (error) throw error;
        return (data || []).map(emp => ({
            id: emp.id,
            firstName: emp.first_name,
            lastName: emp.last_name,
            email: '', // Backend doesn't store email for employees yet
            role: 'WORKER',
            jobTitle: emp.job_title,
            baseRatePerHour: Number(emp.base_rate_per_hour),
            overtimeRatePerHour: Number(emp.overtime_rate_per_hour),
            baseDailyHours: emp.base_daily_hours,
            paymentFrequency: emp.payment_frequency,
            isPaidSubscriber: false
        })) as User[];
    },

    // --- ATTENDANCE ---
    async getLogs(companyId: string): Promise<AttendanceLog[]> {
        const { data, error } = await supabase
            .from('attendance_logs')
            .select('*')
            .eq('company_id', companyId);

        if (error) throw error;
        return data || [];
    },

    async createLog(log: Partial<AttendanceLog>, companyId: string) {
        const { data, error } = await supabase
            .from('attendance_logs')
            .insert([{ ...log, company_id: companyId }])
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};
