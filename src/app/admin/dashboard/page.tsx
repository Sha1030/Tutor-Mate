'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import {
  Users,
  Goal,
  Clock,
  BrainCircuit,
  BookCopy,
  Loader2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from 'recharts';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, collectionGroup } from 'firebase/firestore';
import { useMemo } from 'react';
import { parseISO } from 'date-fns';

const chartData = [
  { month: 'January', students: 186 },
  { month: 'February', students: 305 },
  { month: 'March', students: 237 },
  { month: 'April', students: 73 },
  { month: 'May', students: 209 },
  { month: 'June', students: 214 },
];

const chartConfig = {
  students: {
    label: 'Active Students',
    color: 'hsl(var(--primary))',
  },
};

export default function AdminDashboardPage() {
  const firestore = useFirestore();

  const usersCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'users') : null),
    [firestore]
  );
  const { data: students, isLoading: isLoadingStudents } =
    useCollection(usersCollection);

  const coursesCollectionGroup = useMemoFirebase(
    () => (firestore ? collectionGroup(firestore, 'courses') : null),
    [firestore]
  );
  const { data: allCourses, isLoading: isLoadingCourses } = useCollection(
    coursesCollectionGroup
  );

  const sessionsCollectionGroup = useMemoFirebase(
    () => (firestore ? collectionGroup(firestore, 'tutoringSessions') : null),
    [firestore]
  );
  const { data: allSessions, isLoading: isLoadingSessions } = useCollection(
    sessionsCollectionGroup
  );

  const stats = useMemo(() => {
    const studentCount = students?.length ?? 0;
    const coursesGeneratedCount = allCourses?.length ?? 0;

    const coursesCompletedCount =
      allCourses?.filter(
        (course) => course.modules && course.progress >= course.modules.length
      ).length ?? 0;

    const totalTimeSpent =
      allSessions?.reduce((acc, session) => {
        if (session.startTime && session.endTime) {
          try {
            const start = parseISO(session.startTime);
            const end = parseISO(session.endTime);
            const duration = (end.getTime() - start.getTime()) / (1000 * 60); // duration in minutes
            return acc + duration;
          } catch (e) {
            return acc;
          }
        }
        return acc;
      }, 0) ?? 0;

    return {
      studentCount,
      coursesGeneratedCount,
      coursesCompletedCount,
      totalTimeSpent: Math.round(totalTimeSpent),
    };
  }, [students, allCourses, allSessions]);

  const isLoading =
    isLoadingStudents || isLoadingCourses || isLoadingSessions;

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome back! Here's an overview of your platform.
        </p>
      </header>

      {isLoading ? (
        <div className="flex h-64 w-full items-center justify-center rounded-lg border bg-card">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.studentCount}</div>
                <p className="text-xs text-muted-foreground">
                  Total registered students
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Courses Generated
                </CardTitle>
                <BookCopy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.coursesGeneratedCount}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total courses enrolled by students
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Courses Completed
                </CardTitle>
                <Goal className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.coursesCompletedCount}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total courses finished by students
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Time Spent
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.totalTimeSpent} mins
                </div>
                <p className="text-xs text-muted-foreground">
                  Total student study time
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Performance Prediction
                </CardTitle>
                <BrainCircuit className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">82%</div>
                <p className="text-xs text-muted-foreground">
                  Predicted average student success
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Student Engagement</CardTitle>
              <CardDescription>
                Monthly active students for the last 6 months.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={chartConfig}
                className="min-h-[200px] w-full"
              >
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={chartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                    />
                    <YAxis />
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent />}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar
                      dataKey="students"
                      fill="var(--color-students)"
                      radius={4}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
