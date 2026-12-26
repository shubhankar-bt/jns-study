import { Menu, Search } from "lucide-react";
import { Brand } from "@/components/shared/Brand";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  { label: "Home", href: "#top" },
  { label: "Current Affairs", href: "#current-affairs" },
  { label: "Study Materials", href: "#study-materials" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <nav className="container-shell grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]" aria-label="Main navigation">
        <Brand />
        <div className="hidden items-center gap-8 lg:flex">
          {links.map((link, index) => (
            <a key={link.label} href={link.href} className={`nav-link ${index === 0 ? "nav-link-active" : ""}`}>
              {link.label}
            </a>
          ))}
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
          <Button variant="ghost" size="icon" aria-label="Search">
            <Search />
          </Button>
          <Button variant="ghost" className="hidden sm:inline-flex">Login</Button>
          <Button className="hidden md:inline-flex">Start Learning</Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[20rem] border-border bg-background p-6">
              <SheetHeader className="text-left">
                <SheetTitle><Brand /></SheetTitle>
                <SheetDescription className="sr-only">JNS Study navigation</SheetDescription>
              </SheetHeader>
              <div className="mt-10 flex flex-col gap-1">
                {links.map((link) => (
                  <a key={link.label} href={link.href} className="rounded-lg px-3 py-3 text-base font-semibold text-foreground transition-colors hover:bg-accent hover:text-primary">
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="mt-8 grid gap-3 border-t border-border pt-6">
                <Button variant="outline">Login</Button>
                <Button>Start Learning</Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
