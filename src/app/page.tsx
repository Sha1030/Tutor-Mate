import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function Home() {
  const heroImage = PlaceHolderImages.find(
    (image) => image.id === 'hero-background'
  );

  return (
    <main className="relative min-h-screen w-full">
      {heroImage && (
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          className="object-cover object-center"
          priority
          data-ai-hint={heroImage.imageHint}
        />
      )}
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center text-center text-white p-4">
        <h1 className="font-headline text-6xl md:text-8xl font-bold tracking-tighter">
          TutorMate
        </h1>
        <p className="mt-4 max-w-2xl text-lg md:text-xl text-neutral-200">
          Your personal AI-powered guide to mastering any subject. Unlock your full potential with tailored tutoring sessions.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-lg py-7 px-8">
            <Link href="/login/student">
              Student Portal <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary" className="font-semibold text-lg py-7 px-8">
            <Link href="/login/admin">
              Admin Portal <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
