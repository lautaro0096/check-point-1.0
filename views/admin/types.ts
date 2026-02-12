import { Archive, Briefcase, LucideIcon, UserMinus, Users } from 'lucide-react';

export interface AdminDocument {
    id: string;
    title: string;
    category: 'RECIBO' | 'BAJA' | 'CONTRATO' | 'GRAL';
    content: string;
    date: Date;
    relatedUserId?: string;
}

export interface CategoryConfig {
    label: string;
    cardboardColor: string;
    tabColor: string;
    labelColor: string;
    textColor: string;
    icon: LucideIcon;
    parent?: string; // Para anidar carpetas
    isSubfolder?: boolean;
}

export const DOC_CATEGORIES: Record<string, CategoryConfig> = {
    'RECIBO': {
        label: 'PERSONAL / NÓMINAS',
        cardboardColor: 'bg-[#dcb488]', // Cartón Manila Clásico
        tabColor: 'bg-[#c5a076]',
        labelColor: 'bg-green-100',
        textColor: 'text-green-900',
        icon: Users
    },
    'CONTRATO': {
        label: 'CONTRATOS DE TRABAJO',
        cardboardColor: 'bg-[#5d737e]', // Cartón Azul/Gris Archivo
        tabColor: 'bg-[#4b5d67]',
        labelColor: 'bg-blue-50',
        textColor: 'text-blue-900',
        icon: Briefcase
    },
    'GRAL': {
        label: 'DOCUMENTACIÓN GRAL.',
        cardboardColor: 'bg-[#8c7b70]', // Cartón Marrón Oscuro
        tabColor: 'bg-[#75665c]',
        labelColor: 'bg-orange-50',
        textColor: 'text-orange-900',
        icon: Archive
    },
};
