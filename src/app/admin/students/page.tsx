'use client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const StudentRow = ({ student }: { student: any }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Note: This is a placeholder for actual student progress.
    // In a real application, this would be fetched from the database.
    setProgress(Math.floor(Math.random() * 101));
  }, []);

  return (
    <TableRow>
      <TableCell className="font-medium">
        {student.name || 'N/A'}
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
  const firestore = useFirestore();
  
  const studentsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'users') : null),
    [firestore]
  );
  
  const { data: students, isLoading } = useCollection(studentsCollection);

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
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8">
                      <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    </TableCell>
                  </TableRow>
                ) : students && students.length > 0 ? (
                  students.map((student) => (
                    <StudentRow key={student.id} student={student} />
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                      No students found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
