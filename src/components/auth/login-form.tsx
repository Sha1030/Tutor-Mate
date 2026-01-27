"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { useAuth, initiateEmailSignIn, initiateEmailSignUp } from "@/firebase";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters.",
  }),
});

type LoginFormProps = {
  userType: "student" | "admin";
  title: string;
  description: string;
};

export function LoginForm({ userType, title, description }: LoginFormProps) {
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();
  const [isSignUp, setIsSignUp] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth) return;

    if (isSignUp) {
      initiateEmailSignUp(auth, values.email, values.password);
      toast({
        title: "Account Created",
        description: "You have been signed up successfully.",
      });
    } else {
      initiateEmailSignIn(auth, values.email, values.password);
    }
    const targetPath = userType === "admin" ? "/admin/dashboard" : "/student/dashboard";
    router.push(targetPath);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
            <BookOpen className="w-12 h-12 text-primary"/>
        </div>
        <CardTitle className="text-2xl font-headline">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="name@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Password</FormLabel>
                    <Link
                      href="#"
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full">
              {isSignUp ? 'Sign Up' : 'Sign In'}
            </Button>
            <p className="text-sm text-muted-foreground text-center">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <Button variant="link" type="button" onClick={() => setIsSignUp(!isSignUp)} className="text-primary font-medium hover:underline p-0 h-auto">
                {isSignUp ? "Sign In" : "Sign up"}
              </Button>
            </p>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
