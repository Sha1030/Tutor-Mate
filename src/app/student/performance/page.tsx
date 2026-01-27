'use client';

import { useState } from 'react';
import {
  generatePersonalizedTutoringSession,
  PersonalizedTutoringSessionOutput,
} from '@/ai/flows/personalized-tutoring-session';
import {
  useUser,
  useFirestore,
  useDoc,
  useMemoFirebase,
} from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';

const defaultAcademicRecord = {
  Overall: {
    grade: 'B+',
    notes:
      'Student shows good potential but needs to work on consistency across subjects. Recently scored well in Biology but struggled with a recent Algebra test.',
  },
  Mathematics: {
    grade: 'C+',
    recent_scores: ['65% on Algebra Quiz'],
    notes: 'Struggles with complex algebraic equations and word problems.',
  },
  Science: {
    grade: 'A-',
    recent_scores: ['92% on Biology Exam'],
    notes: 'Excellent understanding of cellular biology. Chemistry concepts are solid.',
  },
};

export default function StudentPerformancePage() {
  const [insights, setInsights] =
    useState<PersonalizedTutoringSessionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  const { data: studentData, isLoading: isStudentLoading } =
    useDoc(userDocRef);

  const academicRecordRef = useMemoFirebase(
    () =>
      firestore && studentData?.academicRecordId
        ? doc(
            firestore,
            'users',
            studentData.id,
            'academicRecords',
            studentData.academicRecordId
          )
        : null,
    [firestore, studentData]
  );
  const { data: academicRecord, isLoading: isRecordLoading } =
    useDoc(academicRecordRef);

  async function handleGenerateInsights() {
    if (!user || !firestore || !studentData) return;

    setIsLoading(true);
    setInsights(null);
    let recordToUse = academicRecord;

    try {
      if (!recordToUse) {
        if (!academicRecordRef) {
          throw new Error(
            'Cannot generate insights: academic record reference is not available.'
          );
        }
        const newRecordData = {
          id: studentData.academicRecordId,
          studentId: user.uid,
          grades: JSON.stringify(defaultAcademicRecord, null, 2),
        };
        await setDoc(academicRecordRef, newRecordData);
        recordToUse = newRecordData;
      }

      let academicDataForAI = recordToUse?.grades;

      // If the existing record is the default "new student" placeholder,
      // use the more detailed defaultAcademicRecord to ensure the AI has
      // enough context to generate meaningful insights.
      if (academicDataForAI) {
        try {
          const parsedGrades = JSON.parse(academicDataForAI);
          if (parsedGrades.Status && parsedGrades.Status.includes("New student")) {
            academicDataForAI = JSON.stringify(defaultAcademicRecord, null, 2);
          }
        } catch (e) {
          // Not valid JSON, or doesn't have the Status field.
          // Proceed with the existing data.
        }
      }

      if (!academicDataForAI) {
        throw new Error('Academic record is missing grade data.');
      }

      const result = await generatePersonalizedTutoringSession({
        academicRecord:
          typeof academicDataForAI === 'string'
            ? academicDataForAI
            : JSON.stringify(academicDataForAI),
      });
      setInsights(result);
    } catch (error) {
      console.error('Failed to generate insights:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description:
          'There was an error generating your performance insights. Please try again.',
      });
    }
    setIsLoading(false);
  }

  const pageLoading = isStudentLoading || isRecordLoading;

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Performance Insights
        </h1>
        <p className="text-muted-foreground">
          Get personalized AI feedback to improve your learning.
        </p>
      </header>

      {pageLoading ? (
        <div className="flex h-64 w-full items-center justify-center rounded-lg border bg-card">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Generate AI Tutoring Session</CardTitle>
            <CardDescription>
              Click the button to generate a personalized tutoring session based
              on your academic performance. The AI will identify areas for
              improvement and create a focused study plan.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={handleGenerateInsights} disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              Generate Insights
            </Button>
          </CardFooter>
        </Card>
      )}

      {isLoading && (
        <Card className="mt-8">
          <CardContent className="pt-6 text-center">
            <div className="flex justify-center items-center flex-col gap-4">
              <Sparkles className="h-12 w-12 text-primary animate-pulse" />
              <p className="text-muted-foreground">
                Analyzing your performance and generating insights...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {insights && !isLoading && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">
              {insights.sessionTitle}
            </CardTitle>
            <CardDescription>
              Here is your personalized plan to help you improve.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion
              type="single"
              collapsible
              defaultValue="item-0"
              className="w-full"
            >
              <AccordionItem value="item-0">
                <AccordionTrigger>Topics to Review</AccordionTrigger>
                <AccordionContent>
                  <div className="flex flex-wrap gap-2">
                    {insights.topicsToReview.map((topic, index) => (
                      <Badge key={index} variant="secondary">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-1">
                <AccordionTrigger>Practice Questions</AccordionTrigger>
                <AccordionContent>
                  <ul className="list-decimal list-inside space-y-3">
                    {insights.questions.map((q, index) => (
                      <li key={index}>{q}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Helpful Hints</AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc list-inside space-y-3 text-muted-foreground">
                    {insights.hints.map((hint, index) => (
                      <li key={index}>{hint}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
