import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import starlightLlmsTxt from "starlight-llms-txt";

export default defineConfig({
  site: "https://smadr.dev",
  // The how-to pages were published under /guides/ until the docs folders took
  // the org's Diataxis names. Each old address still resolves.
  redirects: {
    "/guides/ci-validation": "/how-to/ci-validation/",
    "/guides/local-validation": "/how-to/local-validation/",
    "/guides/ai-integration": "/how-to/ai-integration/",
  },
  integrations: [
    starlight({
      plugins: [starlightLlmsTxt()],
      title: "Structured MADR",
      customCss: ["./src/styles/mif-brand.css", "./src/styles/site.css"],
      logo: {
        light: "./src/assets/logo-light.svg",
        dark: "./src/assets/logo-dark.svg",
        replacesTitle: true,
      },
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/modeled-information-format/structured-madr",
        },
      ],
      sidebar: [
        {
          label: "Welcome",
          items: [{ label: "Introduction", slug: "index" }],
        },
        {
          label: "Tutorials",
          items: [
            { label: "Getting Started", slug: "tutorials/getting-started" },
            { label: "Your First ADR", slug: "tutorials/first-adr" },
          ],
        },
        {
          label: "How-to Guides",
          items: [
            { label: "Set Up CI Validation", slug: "how-to/ci-validation" },
            { label: "Validate Locally", slug: "how-to/local-validation" },
            {
              label: "Integrate with AI Tools",
              slug: "how-to/ai-integration",
            },
          ],
        },
        {
          label: "Reference",
          items: [
            {
              label: "Specification",
              items: [
                {
                  label: "Overview",
                  slug: "reference/specification/overview",
                },
                {
                  label: "Frontmatter",
                  slug: "reference/specification/frontmatter",
                },
                {
                  label: "Body Sections",
                  slug: "reference/specification/body-sections",
                },
                {
                  label: "File Naming & Validation",
                  slug: "reference/specification/file-naming",
                },
                {
                  label: "Extensions & Security",
                  slug: "reference/specification/extensions",
                },
              ],
            },
            { label: "Schema", slug: "reference/schema" },
            { label: "GitHub Action", slug: "reference/github-action" },
            { label: "MIF Compliance", slug: "reference/mif-compliance" },
            { label: "Templates", slug: "reference/templates" },
            { label: "Changelog", slug: "reference/changelog" },
          ],
        },
        {
          label: "Explanation",
          items: [
            {
              label: "Why Structured MADR",
              slug: "explanation/why-structured-madr",
            },
            {
              label: "Format Comparison",
              slug: "explanation/format-comparison",
            },
            {
              label: "Design Decisions",
              slug: "explanation/design-decisions",
            },
          ],
        },
        {
          label: "MIF ecosystem",
          items: [
            { label: "MIF home", link: "https://modeled-information-format.github.io/" },
            { label: "Ecosystem docs", link: "https://modeled-information-format.github.io/docs/" },
            { label: "mif-rs", link: "https://modeled-information-format.github.io/mif-rs/" },
            { label: "mif-release", link: "https://modeled-information-format.github.io/mif-release/" },
            { label: "mif-retrieval", link: "https://modeled-information-format.github.io/mif-retrieval/" },
            { label: "mif-docs", link: "https://modeled-information-format.github.io/mif-docs-plugin/" },
            { label: "Ontology corpus", link: "https://modeled-information-format.github.io/ontologies/" },
            { label: "Plugin marketplace", link: "https://modeled-information-format.github.io/claude-code-plugins/" },
            { label: "Specification (mif-spec.dev)", link: "https://mif-spec.dev/introduction/" },
          ],
        },
      ],
    }),
  ],
});
