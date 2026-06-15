import { useEffect } from "react";

export default function useSEO({ title, description, canonicalPath }) {
  useEffect(() => {
    if (title) {
      document.title = `${title} | Issue Reporting Portal`;
    }

    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.setAttribute("name", "description");
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute("content", description);
    }

    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement("link");
      linkCanonical.setAttribute("rel", "canonical");
      document.head.appendChild(linkCanonical);
    }
    const origin = window.location.origin;
    const path = canonicalPath || window.location.pathname;
    linkCanonical.setAttribute("href", `${origin}${path}`);
  }, [title, description, canonicalPath]);
}
