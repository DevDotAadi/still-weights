import Link from "next/link";
import { FooterBrandLink } from "./FooterBrandLink";

const essay = "/research/learning-in-weight-space";

export function SiteFooter() {
  return (
    <footer className="org-shell site-footer">
      <FooterBrandLink />
      <nav aria-label="Research">
        <Link href="/#research">Research</Link>
        <Link href="/#publications">Publications</Link>
        <Link href="/#open-source">Open Source</Link>
        <Link href="/#about">About</Link>
      </nav>
      <nav aria-label="Learning in Weight Space">
        <Link href={essay}>Weight space</Link>
        <Link href={essay + "#network"}>Network demo</Link>
        <Link href={essay + "#questions"}>Questions</Link>
        <Link href={essay + "#references"}>Related work</Link>
      </nav>
      <nav aria-label="Aditya Singh’s profiles">
        <a href="https://x.com/AdityasLogs">X (Twitter)</a>
        <a href="https://www.linkedin.com/in/aditya-singh-b60a04362/">LinkedIn</a>
        <a href="https://github.com/DevDotAadi">GitHub</a>
        <span>© Still Weights</span>
      </nav>
    </footer>
  );
}
