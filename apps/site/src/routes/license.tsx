import { createFileRoute } from "@tanstack/react-router"

import { SecondaryCta } from "@/components/cta"
import { REPOSITORY } from "@/components/header/nav"
import { Card, CardGrid } from "@/components/page/cards"
import { Accent, Page, PageHero, PageSection } from "@/components/page/page"
import { LicenceArt } from "@/components/page/hero-art"
import registryCss from "@/styles/registry.css?url"
import { KIRANA_SITE } from "@workspace/create/site.ts"
import { pageHead } from "@/lib/page-head"

/** Each project Kirana UI builds on, with its licence, as each package declares it. */
const BUILDS_ON = [
  {
    name: "shadcn/ui",
    href: "https://ui.shadcn.com",
    license: "MIT",
    what: "The components, blocks, charts and styles it ports",
  },
  {
    name: "Kirana",
    href: KIRANA_SITE,
    license: "MIT",
    what: "The compiler, and the installer, kirana-style ui",
  },
  {
    name: "Kirana Primitives",
    href: "https://github.com/kirana-style/primitives",
    license: "MIT",
    what: "The family's headless library, a base on every framework",
  },
  {
    name: "Base UI",
    href: "https://base-ui.com",
    license: "MIT",
    what: "A React base",
  },
  {
    name: "React Aria",
    href: "https://react-spectrum.adobe.com/react-aria/",
    license: "Apache-2.0",
    what: "A React base",
  },
  {
    name: "Ark UI",
    href: "https://ark-ui.com",
    license: "MIT",
    what: "A base on Vue, Svelte and Solid",
  },
  {
    name: "Reka UI",
    href: "https://reka-ui.com",
    license: "MIT",
    what: "A Vue base",
  },
  {
    name: "Bits UI",
    href: "https://bits-ui.com",
    license: "MIT",
    what: "A Svelte base",
  },
  {
    name: "NG Primitives",
    href: "https://angularprimitives.com",
    license: "Apache-2.0",
    what: "An Angular base",
  },
  {
    name: "UI SDK",
    href: "https://ui-sdk.dev",
    license: "Apache-2.0",
    what: "A base on every framework",
  },
  {
    name: "TanStack Charts",
    href: "https://tanstack.com/charts",
    license: "MIT",
    what: "The charts",
  },
  {
    name: "d3-shape",
    href: "https://d3js.org/d3-shape",
    license: "ISC",
    what: "The charts' curves",
  },
  {
    name: "Hugeicons",
    href: "https://hugeicons.com",
    license: "MIT",
    what: "The free icons",
  },
  {
    name: "Inter, Geist, Oxanium",
    license: "OFL-1.1",
    what: "The site's fonts",
  },
] as const

/** `/license`, as the Kirana site's: Kirana UI's licence, and what it builds on. */
export const Route = createFileRoute("/license")({
  head: () => {
    const { meta, links } = pageHead({
      title: "License · Kirana UI",
      description:
        "Kirana UI is MIT licensed, and so is most of what it builds on.",
      path: "/license",
    })
    return {
      meta,
      links: [...links, { rel: "stylesheet", href: registryCss }],
    }
  },
  component: License,
})

function License() {
  return (
    <Page scene="old-hall">
      <PageHero
        label="License"
        title={
          <>
            MIT, <Accent>and what it builds on.</Accent>
          </>
        }
        lede="Kirana UI is released under the MIT License, copyright the Kirana authors. The components you install are files in your project, yours to change."
        art={<LicenceArt />}
        actions={
          <SecondaryCta
            render={
              <a
                href={`${REPOSITORY}/blob/main/LICENSE`}
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            Read the licence
          </SecondaryCta>
        }
      />
      <PageSection
        number="01"
        label="What it builds on"
        title="What it is built from, and each licence"
        lede="Each licence as the project's own package declares it."
      >
        <CardGrid>
          {BUILDS_ON.map((project) => (
            <Card
              key={project.name}
              title={project.name}
              meta={project.license}
              href={"href" in project ? project.href : undefined}
            >
              {project.what}
            </Card>
          ))}
        </CardGrid>
      </PageSection>
      <PageSection
        number="02"
        label="Brand"
        title="The mark"
        lede="shadcn/ui is copyright shadcn, under the MIT License. The K in the site's header and footer is Kirana's mark, MIT licensed by the Kirana authors."
      />
    </Page>
  )
}
