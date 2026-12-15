import { createFileRoute } from "@tanstack/react-router"

import { CreatePage } from "@/components/create-page"
import { SiteHeader } from "@/components/site-header"
import registryCss from "@/styles/registry.css?url"
import { pageHead } from "@/lib/page-head"

/** `/create`: the full editor of the site's design, and the project it starts. */
export const Route = createFileRoute("/create")({
  head: () => {
    const { meta, links } = pageHead({
      title: "Create · Kirana UI",
      description:
        "Pick a style, colours, fonts and a radius on live components, then get the one command that starts a project with them.",
      path: "/create",
      card: "create",
    })
    return {
      meta,
      links: [...links, { rel: "stylesheet", href: registryCss }],
    }
  },
  component: Create,
})

function Create() {
  return (
    <>
      <SiteHeader designer />
      <CreatePage />
    </>
  )
}
