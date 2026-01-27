'use client';

import { useState } from 'react';
import {
  generatePersonalizedTutoringSession,
  PersonalizedTutoringSessionOutput,
} from '@/ai/flows/personalized-tutoring-session';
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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const exampleInput = `Overall:
Grade: B+
Notes: I'm doing pretty well in most subjects, but I'm struggling to keep up with my Algebra homework. My last test score was a 65%.

Subjects:
- Mathematics (Algebra): C+
- Science (Biology): A-
- English: B
`;

export default function StudentPerformancePage() {
  const [insights, setInsights] =
    useState<PersonalizedTutoringSessionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [academicInput, setAcademicInput] = useState<string>(exampleInput);

  async function handleGenerateInsights() {
    if (!academicInput.trim()) {
      toast({
        variant: 'destructive',
        title: 'Input Required',
        description:
          'Please describe your academic performance before generating insights.',
      });
      return;
    }

    setIsLoading(true);
    setInsights(null);

    try {
      const result = await generatePersonalizedTutoringSession({
        academicRecord: academicInput,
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

      <Card>
        <CardHeader>
          <CardTitle>Generate AI Tutoring Session</CardTitle>
          <CardDescription>
            Describe your academic performance below. Include subjects, recent
            grades or scores, and any areas where you're struggling. The more
            detail you provide, the better the AI-generated study plan will be.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid w-full gap-2">
            <Label htmlFor="performance-input">Your Academic Performance</Label>
            <Textarea
              id="performance-input"
              placeholder="e.g., I'm getting a B in Math but I failed my last test on fractions..."
              value={academicInput}
              onChange={(e) => setAcademicInput(e.target.value)}
              rows={8}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleGenerateInsights}
            disabled={isLoading || !academicInput.trim()}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            Generate Insights
          </Button>
        </CardFooter>
      </Card>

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
