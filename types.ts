
export enum UserRole {
  ADMIN = 'ADMIN',
  WORKER = 'WORKER'
}

export type PaymentFrequency = 'Diario' | 'Semanal' | 'Quincenal' | 'Mensual';

export interface RateChangeLog {
  id: string;
  date: Date;
  type: 'Base' | 'Extra';
  oldValue: number;
  newValue: number;
  reason?: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  jobTitle?: string;
  baseRatePerHour: number;
  overtimeRatePerHour: number;
  baseDailyHours: number;
  paymentFrequency: PaymentFrequency;
  rateHistory?: RateChangeLog[];
  isPaidSubscriber?: boolean; // Tracking subscription status for admins
  googleId?: string; // For Google Auth
  company_id?: string; // Multi-tenant ID
}

export type ProjectStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED';

export interface Project {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  status: ProjectStatus;
  workDays: number[];
  dailyStartTime: string;
  dailyEndTime: string;
  breakTimeMinutes: number;
  assignedWorkerIds: string[];
  estimatedTotalHours?: number;
  company_id?: string; // Multi-tenant ID
}

export enum PunctualityStatus {
  EARLY = 'EARLY',
  ON_TIME = 'ON_TIME',
  LATE = 'LATE'
}

export interface AttendanceLog {
  id: string;
  userId: string;
  projectId: string;
  checkInTime: Date;
  checkOutTime?: Date;
  checkInLocation: { lat: number; lng: number };
  checkOutLocation?: { lat: number; lng: number };
  regularHours: number;
  overtimeHours: number;
  totalPay: number;
  appliedBaseRate?: number;
  appliedOvertimeRate?: number;
  punctualityStatus?: PunctualityStatus;
  checkInDiffMinutes?: number;
  company_id?: string; // Multi-tenant ID
}

export interface GeoLocation {
  lat: number;
  lng: number;
}

export interface DailyReport {
  summary: string;
  totalCost: number;
  flaggedIncidents: string[];
}

export interface BusinessConfig {
  companyName: string;
  defaultDailyHours: number;
  defaultBreakTimeMinutes: number;
  workingPolicies: {
    workOnRainyDays: boolean;
    workOnHolidays: boolean;
    nightShiftExtraPercentage: number;
    holidayExtraPercentage: number;
  };
}

// --- TOOLBOX TYPES ---

export enum CalculationType {
  SQUARE_90 = 'escuadra_90',
  AREA_M2 = 'metros_cuadrados',
  VOLUME_M3 = 'metros_cubicos',
  CONCRETE_DOSAGE = 'dosificacion_hormigon',
  SLOPE = 'pendiente'
}

export interface ToolInput {
  id: string;
  label: string;
  unit?: string;
  description?: string;
  type?: 'number' | 'select';
  options?: string[];
}

export interface CalculationDef {
  formula: string;
  result_id: string;
  result_label: string;
  unit?: string;
}

export interface Tool {
  tool_id: string;
  name: string;
  category: string;
  description: string;
  inputs: ToolInput[];
  calculation?: CalculationDef;
  usage_instructions: string[];
  example?: Record<string, any>;
  infography?: {
    enabled: boolean;
    asset_url: string;
  };
  ai_capataz?: {
    enabled: boolean;
    script?: string;
    role?: string;
    script_templates?: Record<string, string>;
  };
  // Specific for Concrete
  coefficients?: Record<string, number>;
  modes?: Record<string, any>;
  calculation_logic?: any;
  outputs?: any[];
}

export interface ToolboxData {
  toolbox_id: string;
  name: string;
  description: string;
  version: string;
  tools: Tool[];
}
