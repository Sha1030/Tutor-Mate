'use client'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useEffect, useState } from "react";

const StudentRow = ({ student }: { student: any }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(Math.floor(Math.random() * 101));
  }, []);

  const avatar = PlaceHolderImages.find(p => p.id.includes('student-avatar'));

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={avatar?.imageUrl} alt={student['name']} data-ai-hint={avatar?.imageHint} />
            <AvatarFallback>{student.email?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="font-medium">
            <p>{student.name || 'N/A'}</p>
          </div>
        </div>
      </TableCell>
      <TableCell>{student.email}</TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Progress value={progress} className="w-24"/>
          <span className="text-sm text-muted-foreground">{progress}%</span>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default function StudentProgressPage() {

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Student Progress
        </h1>
        <p className="text-muted-foreground">
          Monitor student performance and engagement.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>All Students</CardTitle>
          <CardDescription>A list of all students in the platform.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                        Student management is disabled with simplified admin login.
                    </TableCell>
                </TableRow>
              </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
