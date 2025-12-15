'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function PlanningPage() {
    const [year, setYear] = useState('2026');

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Multi-year Planning</h1>
                    <p className="text-muted-foreground mt-1">Forecast and assume scenarios for future years</p>
                </div>
                <a href="/" className="text-slate-500 hover:text-slate-900 font-medium">← Back to Dashboard</a>
            </div>

            <Tabs value={year} onValueChange={setYear} className="w-full">
                <TabsList className="grid w-full grid-cols-4 max-w-md mb-8">
                    <TabsTrigger value="2025">2025</TabsTrigger>
                    <TabsTrigger value="2026">2026</TabsTrigger>
                    <TabsTrigger value="2027">2027</TabsTrigger>
                    <TabsTrigger value="2028">2028</TabsTrigger>
                </TabsList>

                <Card>
                    <CardHeader>
                        <CardTitle>{year} Scenario Planning</CardTitle>
                        <CardDescription>Adjust high-level assumptions for {year}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 border rounded-md bg-slate-50 text-center text-muted-foreground">
                            Planning modules for {year} are coming soon.
                        </div>
                    </CardContent>
                </Card>
            </Tabs>
        </div>
    );
}
