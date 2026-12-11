import Link from "next/link";
import { LogoIcon } from "@/components/ui/Logo";

export function Footer() {
  return (
    <footer className="site-footer relative">
      <div className="max-w-[var(--width-container)] mx-auto px-6 py-16">
        {/* 4-Column Grid: Brand, Product, Knowledge Hub, Company & Legal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 mb-12">

          {/* Column 1: Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4 group inline-flex select-none">
              <LogoIcon size={24} />
              <span className="text-ink font-bold text-lg tracking-tight">
                legal<span className="text-iris">gpt</span>
              </span>
            </Link>
            <p className="text-body text-xs sm:text-sm leading-relaxed mb-6">
              AI-assisted contract review &amp; educational legal resource. Uses third-party AI APIs for clause analysis—informational only and not legal advice.
            </p>
            {/* System Status Indicator */}
            <div
              role="status"
              aria-label="System operational status"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-wash border border-rule text-xs"
            >
              <span className="w-2 h-2 rounded-full bg-[#16A34A] " />
              <span className="text-body font-mono text-[11px] font-medium">System Operational</span>
            </div>
          </div>

          {/* Column 2: Product & Platform */}
          <div>
            <h3 className="text-ink font-semibold text-xs mb-4 uppercase tracking-wider">
              Product &amp; Platform
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {[
                { name: "Platform Features", href: "/#features" },
                { name: "Security & Data Handling", href: "/security" },
                { name: "Free Tools Suite", href: "/tools" },
                { name: "Document Workspace", href: "/app/contracts/new" },
                { name: "Architecture & Pipeline", href: "/#how-it-works" },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-subtle hover:text-ink transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Legal Knowledge Hub */}
          <div>
            <h3 className="text-ink font-semibold text-xs mb-4 uppercase tracking-wider">
              Knowledge Hub
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {[
                { name: "Contract Guides Hub", href: "/contracts" },
                { name: "Jurisdiction Hubs", href: "/jurisdictions" },
                { name: "Clause Risk Library", href: "/clauses" },
                { name: "Legal Tech Glossary", href: "/glossary" },
                { name: "Comparisons Hub", href: "/compare" },
                { name: "NDA Teardown Guide", href: "/contracts/nda" },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-subtle hover:text-ink transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Company & Trust */}
          <div>
            <h3 className="text-ink font-semibold text-xs mb-4 uppercase tracking-wider">
              Company &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {[
                { name: "About Our Mission", href: "/about" },
                { name: "Security Architecture", href: "/security" },
                { name: "Privacy Policy", href: "/privacy" },
                { name: "Terms of Service", href: "/terms" },
                { name: "Legal Disclaimer", href: "/disclaimer" },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-subtle hover:text-ink transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-rule pt-8 space-y-4">
          <p className="text-[11px] text-subtle leading-relaxed">
            <strong>Disclaimer:</strong> All guides, tools, and AI analyses on LegalGPT are provided for general informational understanding only and do not constitute legal advice. AI outputs use third-party APIs and can make mistakes. Always refer to official government statutes and consult a licensed attorney in your jurisdiction.
          </p>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-subtle">
            <p>
              © {new Date().getFullYear()} LegalGPT. All rights reserved. Not an attorney-client relationship.
            </p>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="hover:text-ink transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-ink transition-colors">Terms</Link>
              <Link href="/disclaimer" className="hover:text-ink transition-colors">Disclaimer</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
