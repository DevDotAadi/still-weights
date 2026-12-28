"use client";

import { useEffect } from "react";

const LIGHT_ICON = "/icon-light.svg?v=5";
const DARK_ICON = "/icon-dark.svg?v=5";

export function ThemeFavicon() {
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");

    const apply = (isDark: boolean) => {
      const href = isDark ? DARK_ICON : LIGHT_ICON;
      document
        .querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="shortcut icon"]')
        .forEach((node) => {
          if (node.dataset.swFavicon !== "true") {
            node.remove();
          }
        });

      let link = document.querySelector<HTMLLinkElement>('link[data-sw-favicon="true"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        link.type = "image/svg+xml";
        link.sizes = "any";
        link.dataset.swFavicon = "true";
        document.head.appendChild(link);
      }

      if (link.getAttribute("href") !== href) {
        link.setAttribute("href", href);
      }
    };

    apply(query.matches);

    const onChange = (event: MediaQueryListEvent) => apply(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return null;
}
