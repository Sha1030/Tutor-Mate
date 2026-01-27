import { Card, CardContent } from "@/components/ui/card";
import { BookCopy } from "lucide-react";

export default function StudentCoursesPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Courses
        </h1>
        <p className="text-muted-foreground">
          Explore and manage your enrolled courses.
        </p>
      </header>
      <Card className="flex items-center justify-center min-h-[400px]">
        <CardContent className="text-center p-6">
            <BookCopy className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4"/>
            <h2 className="text-xl font-semibold">Coming Soon</h2>
            <p className="text-muted-foreground mt-2">
                Course content and management will be available here.
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
