import { createFileRoute } from "@tanstack/react-router"

import { Customizer } from "@/components/customizer"
import { Agents } from "@/components/home/agents"
import { Hero } from "@/components/home/hero"
import { Page } from "@/components/page/page"
import { Showcase } from "@/components/showcase"
import registryCss from "@/styles/registry.css?url"
import { pageHead } from "@/lib/page-head"
import { SITE_DESCRIPTION, siteTitle } from "@workspace/shell/head"

/**
 * The home page: the hero as the Kirana site's (the claim, Create and Get started, the scene with
 * what Kirana UI is made of), what an agent does with it (`home/agents.tsx`), the showcase of cards in the reader's design, and the footer, in the
 * heritage street and its terracotta.
 */
export const Route = createFileRoute("/")({
  head: () => {
    const { meta, links } = pageHead({
      title: siteTitle(),
      description: SITE_DESCRIPTION,
      path: "/",
    })
    return {
      meta,
      links: [...links, { rel: "stylesheet", href: registryCss }],
    }
  },
  component: Home,
})

function Home() {
  return (
    <>
      <Page scene="heritage-street">
        <Hero />
        <Agents />
        <Showcase />
      </Page>
      <Customizer />
    </>
  )
}
