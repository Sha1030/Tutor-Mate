import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const loginBgImage = PlaceHolderImages.find(
    (image) => image.id === 'login-background'
  );

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center p-4">
      {loginBgImage && (
        <Image
          src={loginBgImage.imageUrl}
          alt={loginBgImage.description}
          fill
          className="object-cover"
          data-ai-hint={loginBgImage.imageHint}
        />
      )}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
      <div className="relative z-10">{children}</div>
    </main>
  );
}
