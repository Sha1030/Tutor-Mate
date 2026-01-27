import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function StudentProgressPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          My Progress
        </h1>
        <p className="text-muted-foreground">
          Track your learning journey and see how far you've come.
        </p>
      </header>
      <Card className="flex items-center justify-center min-h-[400px]">
        <CardContent className="text-center p-6">
            <BarChart3 className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4"/>
            <h2 className="text-xl font-semibold">Coming Soon</h2>
            <p className="text-muted-foreground mt-2">
                Your progress tracking dashboard will appear here.
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
