import { createFileRoute } from "@tanstack/react-router"
import {
  CheckmarkCircle02Icon,
  FavouriteIcon,
  GitBranchIcon,
  JusticeScale01Icon,
  PackageIcon,
  SourceCodeIcon,
} from "@hugeicons/core-free-icons"

import { Card, CardGrid } from "@/components/page/cards"
import { Accent, Page, PageHero, PageSection } from "@/components/page/page"
import { ListArt } from "@/components/page/hero-art"
import registryCss from "@/styles/registry.css?url"
import { pageHead } from "@/lib/page-head"

/** `/open-source`, as the Kirana site's: why Kirana UI is free, and how to take part. */
export const Route = createFileRoute("/open-source")({
  head: () => {
    const { meta, links } = pageHead({
      title: "Open source · Kirana UI",
      description:
        "Why Kirana UI is MIT licensed, what it owes shadcn/ui, and how to take part.",
      path: "/open-source",
    })
    return {
      meta,
      links: [...links, { rel: "stylesheet", href: registryCss }],
    }
  },
  component: OpenSource,
})

function OpenSource() {
  return (
    <Page scene="old-hall">
      <PageHero
        label="Open source"
        title={
          <>
            Built in the open, <Accent>kept free.</Accent>
          </>
        }
        lede="Kirana UI is MIT licensed and built in public, part of Kirana. Every component you install is a file in your project, yours to change."
        art={
          <ListArt
            title="Four principles"
            note="MIT"
            rows={[
              ["The code stays free", "01"],
              ["Yours once installed", "02"],
              ["Upstream, credited", "03"],
              ["Checked in the open", "04"],
            ]}
          />
        }
      />
      <PageSection number="01" label="Principles" title="Four principles">
        <CardGrid cols={4}>
          <Card icon={JusticeScale01Icon} title="The code stays free">
            Everything in the repository is MIT licensed, and the components you
            install carry no other terms.
          </Card>
          <Card icon={PackageIcon} title="Yours once installed">
            Installing copies the source into your project, as shadcn/ui does.
            Nothing at runtime ties you to the registry.
          </Card>
          <Card icon={SourceCodeIcon} title="Upstream, credited">
            Most components are ported from shadcn/ui, MIT licensed, and the
            repository records the commit each was ported from. Fifteen are
            Kirana UI&apos;s own.
          </Card>
          <Card icon={CheckmarkCircle02Icon} title="Checked in the open">
            Every pull request runs the public checks, and each page is compared
            with shadcn/ui&apos;s own site, property by property.
          </Card>
        </CardGrid>
      </PageSection>
      <PageSection number="02" label="Taking part" title="Taking part">
        <CardGrid>
          <Card
            icon={GitBranchIcon}
            title="Contribute"
            href="/docs/project/contributing"
          >
            Report a bug, port a component or a block, fix a page.
          </Card>
          <Card icon={FavouriteIcon} title="Sponsor" href="/sponsor">
            Support Kirana, and Kirana UI with it.
          </Card>
          <Card icon={JusticeScale01Icon} title="The licence" href="/license">
            MIT, and what Kirana UI builds on.
          </Card>
        </CardGrid>
      </PageSection>
    </Page>
  )
}
