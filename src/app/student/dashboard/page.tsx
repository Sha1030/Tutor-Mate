"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  generatePersonalizedTutoringSession,
  PersonalizedTutoringSessionOutput,
} from "@/ai/flows/personalized-tutoring-session";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  academicRecord: z.string().min(50, {
    message: "Please provide at least 50 characters about your academic record.",
  }),
});

export default function StudentDashboardPage() {
  const [session, setSession] = useState<PersonalizedTutoringSessionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      academicRecord: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setSession(null);
    try {
      const result = await generatePersonalizedTutoringSession(values);
      setSession(result);
    } catch (error) {
      console.error("Failed to generate session:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "There was an error generating your tutoring session. Please try again.",
      });
    }
    setIsLoading(false);
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Personalized Tutoring Session
        </h1>
        <p className="text-muted-foreground">
          Let our AI create a study plan tailored just for you.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Generate Your Session</CardTitle>
          <CardDescription>
            Tell us about your academic background, including subjects you've studied, your strengths, and areas where you need help. The more detail, the better!
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="academicRecord"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Academic Record</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., I'm a 10th-grade student struggling with Algebra, especially quadratic equations. I did well in Geometry last year but find abstract concepts difficult. My recent test score was a C-..."
                        className="min-h-[150px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Generate Session
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {isLoading && (
         <Card className="mt-8">
            <CardContent className="pt-6 text-center">
                <div className="flex justify-center items-center flex-col gap-4">
                    <Sparkles className="h-12 w-12 text-primary animate-pulse" />
                    <p className="text-muted-foreground">Crafting your personalized session...</p>
                </div>
            </CardContent>
        </Card>
      )}

      {session && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">{session.sessionTitle}</CardTitle>
            <CardDescription>
              Here is your personalized plan. Work through each section to improve your understanding.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Topics to Review</h3>
              <div className="flex flex-wrap gap-2">
                {session.topicsToReview.map((topic, index) => (
                  <Badge key={index} variant="secondary">{topic}</Badge>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Practice Questions</h3>
              <Accordion type="single" collapsible className="w-full">
                {session.questions.map((question, index) => (
                  <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger>
                      <span className="text-left">{`Question ${index + 1}: ${question}`}</span>
                    </AccordionTrigger>
                    <AccordionContent className="prose prose-sm max-w-none text-muted-foreground">
                      <strong>Hint:</strong> {session.hints[index] || "No hint available."}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
