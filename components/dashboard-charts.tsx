"use client"

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend } from "recharts"

interface SpendingVelocityChartProps {
    data: {
        date: string;
        Budget: number;
        Actuals: number;
    }[]
}

export function SpendingVelocityChart({ data }: SpendingVelocityChartProps) {
    return (
        <ResponsiveContainer width="100%" height={350}>
            <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                    dataKey="date"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                />
                <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, ""]}
                />
                <Legend />
                <Line
                    type="monotone"
                    dataKey="Budget"
                    stroke="#0f172a"
                    strokeWidth={2}
                    activeDot={{ r: 8 }}
                    dot={false}
                />
                <Line
                    type="monotone"
                    dataKey="Actuals"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    activeDot={{ r: 8 }}
                    dot={false}
                />
            </LineChart>
        </ResponsiveContainer>
    )
}

export function BalanceChart() {
    return (
        <div>Pending Implementation</div>
    )
}
