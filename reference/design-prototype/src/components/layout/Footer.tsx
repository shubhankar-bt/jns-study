import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";
import { Brand } from "@/components/shared/Brand";

const columns = [
  { title: "Explore", links: ["Current Affairs", "Study Materials", "Categories"] },
  { title: "Platform", links: ["About", "Contact", "Privacy", "Terms"] },
];

export function Footer() {
  return (
    <footer className="bg-footer text-footer-foreground">
      <div className="container-shell grid gap-12 py-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="max-w-sm">
          <Brand inverse />
          <p className="mt-5 text-sm leading-7 text-footer-muted">
            A focused learning platform for current affairs, study materials and competitive examination preparation.
          </p>
          <div className="mt-6 flex gap-2">
            {[Twitter, Facebook, Instagram, Linkedin].map((Icon, index) => (
              <a key={index} href="#top" className="grid size-9 place-items-center rounded-lg border border-footer-border text-footer-muted transition-colors hover:border-cyan hover:text-cyan-light" aria-label={["Twitter", "Facebook", "Instagram", "LinkedIn"][index]}>
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-bold text-primary-foreground">{column.title}</h2>
            <ul className="mt-5 space-y-3">
              {column.links.map((link) => <li key={link}><a href="#top" className="text-sm text-footer-muted hover:text-primary-foreground">{link}</a></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-footer-border">
        <div className="container-shell py-5 text-xs text-footer-muted">© 2026 JNS STUDY. All rights reserved.</div>
      </div>
    </footer>
  );
}
