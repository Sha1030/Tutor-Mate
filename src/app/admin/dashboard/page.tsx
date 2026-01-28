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
  Loader2,
  BookCopy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from 'recharts';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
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

interface DashboardStats {
  totalStudents: number;
  coursesGenerated: number;
  coursesCompleted: number;
  timeSpent: number; // in minutes
}

export default function AdminDashboardPage() {
  const firestore = useFirestore();
  const usersCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'users') : null),
    [firestore]
  );
  const { data: users, isLoading: usersLoading } =
    useCollection(usersCollection);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (users && firestore) {
      const fetchStats = async () => {
        setIsLoading(true);
        let totalCourses = 0;
        let completedCourses = 0;
        let totalTime = 0;

        for (const user of users) {
          try {
            const coursesCollectionRef = collection(
              firestore,
              'users',
              user.id,
              'courses'
            );
            const coursesSnapshot = await getDocs(coursesCollectionRef);
            totalCourses += coursesSnapshot.size;
            coursesSnapshot.forEach((doc) => {
              const course = doc.data();
              if (course.modules && course.progress >= course.modules.length) {
                completedCourses++;
              }
            });

            const sessionsCollectionRef = collection(
              firestore,
              'users',
              user.id,
              'tutoringSessions'
            );
            const sessionsSnapshot = await getDocs(sessionsCollectionRef);
            sessionsSnapshot.forEach((doc) => {
              const session = doc.data();
              if (session.startTime && session.endTime) {
                try {
                  const start = parseISO(session.startTime);
                  const end = parseISO(session.endTime);
                  const duration = (end.getTime() - start.getTime()) / (1000 * 60); // duration in minutes
                  totalTime += duration;
                } catch (e) {
                  // ignore invalid date
                }
              }
            });
          } catch (error) {
            console.error(`Failed to fetch data for user ${user.id}`, error);
          }
        }

        setStats({
          totalStudents: users.length,
          coursesGenerated: totalCourses,
          coursesCompleted: completedCourses,
          timeSpent: Math.round(totalTime),
        });
        setIsLoading(false);
      };
      fetchStats();
    } else if (!usersLoading) {
      // Handle case where there are no users or firestore is not ready
      setStats({
        totalStudents: 0,
        coursesGenerated: 0,
        coursesCompleted: 0,
        timeSpent: 0,
      });
      setIsLoading(false);
    }
  }, [users, firestore, usersLoading]);

  const dashboardLoading = usersLoading || isLoading;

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

      {dashboardLoading ? (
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
                <div className="text-2xl font-bold">
                  {stats?.totalStudents ?? 0}
                </div>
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
                  {stats?.coursesGenerated ?? 0}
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
                  {stats?.coursesCompleted ?? 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total courses finished by students
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Time Spent</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats?.timeSpent ?? 0} mins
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
              <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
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
