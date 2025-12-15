import { db } from '@/lib/db';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { differenceInDays, parseISO } from 'date-fns';

export default function RenewalRadarPage() {
    const expenses = db.getExpenses();
    const now = new Date('2026-03-01'); // SIMULATED "Current Date" inside 2026

    // Helper to check 90 days
    const isUpcoming = (dateStr?: string) => {
        if (!dateStr) return false;
        const diff = differenceInDays(parseISO(dateStr), now);
        return diff >= 0 && diff <= 90;
    };

    const isExpired = (dateStr?: string) => {
        if (!dateStr) return false;
        const diff = differenceInDays(now, parseISO(dateStr));
        return diff > 0 && diff <= 90; // Expired in last 90 days
    }

    const upcoming = expenses.filter(e => isUpcoming(e.contractEndDate));
    const rearview = expenses.filter(e => isExpired(e.contractEndDate));

    return (
        <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Renewal Radar</h1>
                    <p className="text-muted-foreground mt-1">Lifecycle Manager • Simulated Date: March 1, 2026</p>
                </div>
            </div>

            <Tabs defaultValue="upcoming" className="w-full">
                <TabsList className="grid w-full grid-cols-3 w-[400px]">
                    <TabsTrigger value="upcoming">Upcoming (90d)</TabsTrigger>
                    <TabsTrigger value="rearview">The Rearview</TabsTrigger>
                    <TabsTrigger value="vault">Contract Vault</TabsTrigger>
                </TabsList>

                <TabsContent value="upcoming" className="mt-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {upcoming.map(item => {
                            const isWatchlist = item.keepRemoveDecision === 'Watchlist';
                            return (
                                <Card key={item.id} className={`${isWatchlist ? 'border-red-500 border-l-4' : ''} shadow-sm transition-all hover:shadow-md`}>
                                    <CardHeader className="pb-3">
                                        <div className="flex justify-between items-start">
                                            <CardTitle className="text-lg font-semibold">{item.vendorName}</CardTitle>
                                            <Badge variant={isWatchlist ? "destructive" : "default"}>{item.renewalStatus}</Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground">{item.description}</p>
                                    </CardHeader>
                                    <CardContent className="pb-3">
                                        <div className="grid grid-cols-2 gap-2 text-sm">
                                            <div className="text-muted-foreground">End Date:</div>
                                            <div className="font-medium text-right">{item.contractEndDate}</div>
                                            <div className="text-muted-foreground">Decision:</div>
                                            <div className={`font-medium text-right ${isWatchlist ? 'text-red-600' : ''}`}>{item.keepRemoveDecision}</div>
                                        </div>
                                    </CardContent>
                                    <CardFooter className="flex justify-between pt-3 border-t">
                                        <Button variant="outline" size="sm" className="w-full">
                                            Email CSM
                                        </Button>
                                    </CardFooter>
                                </Card>
                            )
                        })}
                        {upcoming.length === 0 && <p className="text-muted-foreground">No upcoming renewals in the next 90 days.</p>}
                    </div>
                </TabsContent>

                <TabsContent value="rearview" className="mt-6">
                    <div className="space-y-4">
                        {rearview.map(item => (
                            <Card key={item.id} className="flex flex-row items-center justify-between p-4 shadow-sm">
                                <div>
                                    <h3 className="font-semibold text-lg">{item.vendorName}</h3>
                                    <p className="text-sm text-muted-foreground">Ended on {item.contractEndDate}</p>
                                </div>
                                <Badge variant="secondary">Expired</Badge>
                            </Card>
                        ))}
                        {rearview.length === 0 && <p className="text-muted-foreground">No recently expired contracts.</p>}
                    </div>
                </TabsContent>

                <TabsContent value="vault" className="mt-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {expenses.map(item => (
                            <div key={item.id} className="group relative flex flex-col items-center justify-center p-6 border rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                                <div className="h-16 w-16 bg-slate-200 rounded-full flex items-center justify-center mb-4 text-2xl font-bold text-slate-500">
                                    {item.vendorName.charAt(0)}
                                </div>
                                <span className="font-medium">{item.vendorName}</span>
                                <span className="text-xs text-muted-foreground mt-1">View PDF</span>
                            </div>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
