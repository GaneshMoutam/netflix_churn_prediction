import React, { useEffect, useState } from 'react';
import { getInsights } from '../api';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const [stats, setStats] = useState({
        churnRate: 25,
        totalUsers: 2500,
        riskDistribution: [
            { name: 'Low Risk', value: 1200, color: '#22c55e' },
            { name: 'Medium Risk', value: 800, color: '#eab308' },
            { name: 'High Risk', value: 500, color: '#ef4444' },
        ]
    });

    useEffect(() => {
        // Fetch real insights if available
    }, []);

    const COLORS = ['#22c55e', '#eab308', '#ef4444'];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* KPI Cards */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-zinc-900/50 backdrop-blur-md p-6 rounded-2xl border border-white/5">
                <h3 className="text-gray-400 text-sm uppercase tracking-wider flex items-center gap-2">
                    Total Users
                    <span className="text-xs normal-case opacity-50 border border-white/20 rounded px-1.5 ">Dataset Scale</span>
                </h3>
                <p className="text-4xl font-bold text-white mt-2">{stats.totalUsers.toLocaleString()}</p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-zinc-900/50 backdrop-blur-md p-6 rounded-2xl border border-white/5">
                <h3 className="text-gray-400 text-sm uppercase tracking-wider flex items-center gap-2">
                    Churn Rate
                    <span className="text-xs normal-case opacity-50 border border-white/20 rounded px-1.5 ">Health Score</span>
                </h3>
                <p className="text-4xl font-bold text-red-500 mt-2">{stats.churnRate}%</p>
                <p className="text-xs text-gray-500 mt-1">Percentage of users likely to leave.</p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                className="bg-zinc-900/50 backdrop-blur-md p-6 rounded-2xl border border-white/5">
                <h3 className="text-gray-400 text-sm uppercase tracking-wider flex items-center gap-2">
                    High Risk Users
                    <span className="text-xs normal-case opacity-50 border border-white/20 rounded px-1.5 ">Action Needed</span>
                </h3>
                <p className="text-4xl font-bold text-white mt-2">500</p>
                <div className="flex items-center gap-2 mt-2">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                    <span className="text-xs text-red-400">Action Required</span>
                </div>
            </motion.div>

            {/* Charts */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}
                className="col-span-1 lg:col-span-2 bg-zinc-900/50 p-6 rounded-2xl border border-white/5 min-h-[300px]">
                <div className="flex justify-between items-end mb-4">
                    <h3 className="text-lg font-semibold">Risk Distribution</h3>
                    <p className="text-xs text-gray-400">Segments users by urgency level.</p>
                </div>
                <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats.riskDistribution} layout="vertical">
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#9ca3af' }} />
                            <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none' }} itemStyle={{ color: '#fff' }} />
                            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                                {stats.riskDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}
                className="bg-zinc-900/50 p-6 rounded-2xl border border-white/5 min-h-[300px] flex flex-col items-center justify-center">
                <div className="w-full text-left mb-4">
                    <h3 className="text-lg font-semibold">Retention Overview</h3>
                    <p className="text-xs text-gray-400">Projected stability of current base.</p>
                </div>
                <div className="h-[200px] w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={stats.riskDistribution}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {stats.riskDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '8px' }}
                                itemStyle={{ color: '#fff' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="text-2xl font-bold text-white">75%</span>
                    </div>
                </div>
                <p className="text-sm text-gray-500 mt-2">Retention Rate</p>
            </motion.div>
        </div>
    );
};

export default Dashboard;
