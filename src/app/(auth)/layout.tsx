import Image from 'next/image';

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-2">
      <div className="hidden lg:flex items-center justify-center bg-primary-foreground/20 border-r">
        <div className="flex flex-col items-center text-center p-8">
            <div className="flex items-center gap-2 mb-4">
                 <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                <h1 className="text-3xl font-bold text-primary">TeamSync Lite</h1>
            </div>
          <p className="text-muted-foreground max-w-md">
            Streamline your team's workflow, manage tasks, and foster collaboration all in one place.
          </p>
          <Image
            src="https://picsum.photos/800/600"
            alt="Team Collaboration"
            width={800}
            height={600}
            className="mt-8 rounded-lg shadow-xl"
            data-ai-hint="team collaboration"
          />
        </div>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">
        {children}
      </div>
    </div>
  );
}
