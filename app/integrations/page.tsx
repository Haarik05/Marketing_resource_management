import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function IntegrationsPage() {
    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Integrations</h1>
                    <p className="text-muted-foreground mt-1">Connect Kibo MRM with your marketing stack</p>
                </div>
                <a href="/" className="text-slate-500 hover:text-slate-900 font-medium">← Back to Dashboard</a>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            Salesforce
                        </CardTitle>
                        <CardDescription>Sync campaigns and ROI data</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-4">
                            <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">Connected</span>
                        </div>
                        <Button variant="outline" className="w-full">Configure</Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            HubSpot
                        </CardTitle>
                        <CardDescription>Import marketing spend automatically</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-4">
                            <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2 py-1 rounded-full">Not Connected</span>
                        </div>
                        <Button className="w-full">Connect</Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            QuickBooks
                        </CardTitle>
                        <CardDescription>Sync invoices and actuals</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-4">
                            <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2 py-1 rounded-full">Not Connected</span>
                        </div>
                        <Button className="w-full">Connect</Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            Marketo
                        </CardTitle>
                        <CardDescription>Lead attribution and spend tracking</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-4">
                            <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2 py-1 rounded-full">Not Connected</span>
                        </div>
                        <Button className="w-full">Connect</Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
