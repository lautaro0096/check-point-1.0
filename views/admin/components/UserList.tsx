import React from 'react';
import { Briefcase, ArrowRight } from 'lucide-react';
import { User, UserRole } from '../../../types';
import { formatCurrency } from '../../../utils/formatters';

interface UserListProps {
    users: User[];
    setSelectedUserProfile: (user: User) => void;
}

export const UserList: React.FC<UserListProps> = ({ users, setSelectedUserProfile }) => {
    return (
        <div className="md:pl-4">
            <div className="grid grid-cols-1 gap-6 relative z-10 max-w-4xl mx-auto">
                {users.map((u, index) => (
                    <div
                        key={u.id}
                        onClick={() => setSelectedUserProfile(u)}
                        className={`
                            group relative cursor-pointer
                            flex flex-col sm:flex-row items-start sm:items-center gap-4 
                            p-4 sm:p-5 mb-4
                            transition-all duration-300 
                            hover:shadow-xl hover:-translate-y-1 
                            bg-[#fff9c4] // Manila/Index Card Yellow
                            shadow-[2px_3px_5px_rgba(0,0,0,0.15)] border border-[#eaddcf]
                            ${index % 2 === 0 ? '-rotate-1' : 'rotate-1'}
                        `}
                        style={{
                            backgroundImage: 'linear-gradient(to bottom right, #fff9c4, #f7f3a8)',
                        }}
                    >
                        <div className="absolute inset-0 pointer-events-none z-0 mix-blend-multiply opacity-20 bg-[radial-gradient(circle_at_95%_95%,rgba(93,64,55,0.2)_0%,transparent_20%),radial-gradient(circle_at_5%_10%,rgba(93,64,55,0.1)_0%,transparent_15%)]"></div>

                        <div className="relative z-10 flex flex-col sm:flex-row gap-4 w-full">
                            <div className={`
                                shrink-0 w-16 h-16 sm:w-20 sm:h-20 bg-white p-1.5 shadow-md border border-stone-200 
                                transform ${index % 2 === 0 ? '-rotate-2' : 'rotate-1'} group-hover:rotate-0 transition-transform duration-300
                                flex flex-col items-center relative
                            `}>
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-3 h-8 border-2 border-stone-500 rounded-full z-20"></div>

                                <div className="w-full flex-1 bg-stone-100 border border-stone-200 flex items-center justify-center overflow-hidden">
                                    {u.role === UserRole.ADMIN ? (
                                        <Briefcase className="w-6 h-6 text-stone-400" />
                                    ) : (
                                        <div className="text-xl font-hand font-bold text-stone-400">{u.firstName.charAt(0)}{u.lastName.charAt(0)}</div>
                                    )}
                                </div>
                                <div className="h-3 w-full"></div>
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="font-typewriter text-[10px] font-bold text-[#8d6e63] tracking-widest uppercase">
                                        INDEX: {u.id}
                                    </span>
                                    {u.role === UserRole.ADMIN && (
                                        <span className="px-1.5 py-0.5 bg-stone-800 text-white text-[9px] font-typewriter font-bold uppercase tracking-widest rounded-sm">
                                            Admin
                                        </span>
                                    )}
                                </div>
                                <h3 className="font-hand font-bold text-2xl sm:text-3xl text-[#5d4037] truncate leading-none mb-1 group-hover:text-black transition-colors">
                                    {u.lastName}, {u.firstName}
                                </h3>
                                <div className="flex items-center gap-2">
                                    <div className="bg-transparent border-b border-[#d7c9b1] px-0 py-0.5 inline-block">
                                        <span className="font-typewriter text-xs font-bold text-[#8d6e63] uppercase tracking-tight not-italic">
                                            {u.jobTitle || 'Sin Cargo'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-row sm:flex-col items-center sm:items-end gap-4 sm:gap-1 w-full sm:w-auto mt-2 sm:mt-0 justify-between sm:justify-end border-t sm:border-none border-[#eaddcf] pt-2 sm:pt-0">
                                <div className="text-left sm:text-right">
                                    <span className="block text-[10px] font-bold text-[#bcaaa4] uppercase tracking-wider font-typewriter">Valor Jornada ({u.baseDailyHours}h)</span>
                                    <span className="font-mono font-bold text-lg text-[#5d4037]">
                                        ${formatCurrency(u.baseRatePerHour * u.baseDailyHours)}
                                    </span>
                                </div>

                                <div className="bg-transparent text-[#d7c9b1] group-hover:text-[#8d6e63] transition-all">
                                    <ArrowRight className="w-5 h-5" />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
