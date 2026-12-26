import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinalCTA() {
  return (
    <section className="py-14 sm:py-20">
      <div className="container-shell">
        <div className="cta-band relative overflow-hidden px-6 py-12 text-center sm:px-12">
          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold text-primary-foreground sm:text-4xl">Make Every Day a Step Forward.</h2>
            <p className="mt-4 text-base text-primary-foreground/75 sm:text-lg">Build a consistent learning habit with JNS STUDY.</p>
            <Button size="lg" variant="secondary" className="mt-7" asChild><a href="#current-affairs">Start Exploring <ArrowRight /></a></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
