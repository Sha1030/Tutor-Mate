'use client';

import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
} from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { BookCheck, Clock, Percent } from 'lucide-react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from 'recharts';
import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { Loader2 } from 'lucide-react';

const chartConfig = {
  sessions: {
    label: 'Tutoring Sessions',
    color: 'hsl(var(--primary))',
  },
};

export default function StudentProgressPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const tutoringSessionsCollection = useMemoFirebase(
    () =>
      user ? collection(firestore, 'users', user.uid, 'tutoringSessions') : null,
    [user, firestore]
  );
  
  const enrolledCoursesCollection = useMemoFirebase(
    () => (user ? collection(firestore, 'users', user.uid, 'courses') : null),
    [user, firestore]
  );

  const { data: sessions, isLoading: isSessionsLoading } = useCollection(
    tutoringSessionsCollection
  );
  
  const { data: enrolledCourses, isLoading: areCoursesLoading } = useCollection(
    enrolledCoursesCollection
  );

  const totalSessions = sessions?.length || 0;
  const totalTime = useMemo(() => {
    if (!sessions) return 0;
    return sessions.reduce((acc, session) => {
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
    }, 0);
  }, [sessions]);

  const chartData = useMemo(() => {
    if (!sessions) return [];
    const monthlyData: { [key: string]: number } = {};

    sessions.forEach((session) => {
      if (session.startTime) {
        try {
          const month = format(parseISO(session.startTime), 'MMM yyyy');
          if (monthlyData[month]) {
            monthlyData[month]++;
          } else {
            monthlyData[month] = 1;
          }
        } catch (e) {
          // Ignore invalid date formats
        }
      }
    });

    const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
      // Custom sort for 'MMM yyyy' format
      const [aMonth, aYear] = a.split(' ');
      const [bMonth, bYear] = b.split(' ');
      const dateA = new Date(`${aMonth} 1, ${aYear}`);
      const dateB = new Date(`${bMonth} 1, ${bYear}`);
      return dateA.getTime() - dateB.getTime();
    });

    return sortedMonths.map((month) => ({
      month: month.replace(' ', '\n'), // Show year on new line for better readability
      sessions: monthlyData[month],
    }));
  }, [sessions]);

  const completedCourses = useMemo(() => {
    if (!enrolledCourses) return 0;
    return enrolledCourses.filter(course => course.progress >= course.modules.length).length;
  }, [enrolledCourses]);

  const averageQuizScore = useMemo(() => {
    if (!sessions) return 0;
    const quizSessions = sessions.filter(s => s.sessionType === 'quiz' && typeof s.score === 'number');
    if (quizSessions.length === 0) return 0;
    const totalScore = quizSessions.reduce((acc, s) => acc + s.score, 0);
    return Math.round(totalScore / quizSessions.length);
  }, [sessions]);


  const isLoading = isUserLoading || isSessionsLoading || areCoursesLoading;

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

      {isLoading ? (
        <div className="flex h-64 w-full items-center justify-center rounded-lg border bg-card">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Sessions
                </CardTitle>
                <BookCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalSessions}</div>
                <p className="text-xs text-muted-foreground">
                  Completed tutoring sessions
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Study Time
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round(totalTime)} mins
                </div>
                <p className="text-xs text-muted-foreground">
                  Total time spent in sessions
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Courses Completed
                </CardTitle>
                <BookCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedCourses}</div>
                <p className="text-xs text-muted-foreground">
                  Number of courses you've completed
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Average Quiz Score
                </CardTitle>
                <Percent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{averageQuizScore}%</div>
                <p className="text-xs text-muted-foreground">
                  Average score across all quizzes
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Session Activity</CardTitle>
              <CardDescription>
                Your tutoring sessions over the past months.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ChartContainer
                  config={chartConfig}
                  className="min-h-[200px] w-full"
                >
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chartData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                      <CartesianGrid vertical={false} />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                        interval={0}
                        style={{ whiteSpace: 'pre-line', fontSize: '12px' }}
                      />
                      <YAxis allowDecimals={false} />
                      <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent />}
                      />
                      <Bar
                        dataKey="sessions"
                        name="Sessions"
                        fill="var(--color-sessions)"
                        radius={4}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="flex h-[350px] w-full items-center justify-center text-center">
                  <p className="text-muted-foreground">
                    No session data available yet. <br />
                    Start a tutoring session to see your progress!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
