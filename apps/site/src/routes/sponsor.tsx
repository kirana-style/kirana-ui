import { createFileRoute } from "@tanstack/react-router"
import {
  FavouriteIcon,
  Invoice01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"

import { SecondaryCta } from "@/components/cta"
import { Card, CardGrid } from "@/components/page/cards"
import { Accent, Page, PageHero, PageSection } from "@/components/page/page"
import { ListArt } from "@/components/page/hero-art"
import registryCss from "@/styles/registry.css?url"
import { KIRANA_SITE } from "@workspace/create/site.ts"
import { pageHead } from "@/lib/page-head"

const KIRANA_SPONSORS = `${KIRANA_SITE}/sponsors`

/** `/sponsor`, as the Kirana site's: Kirana UI is part of Kirana, so its sponsors are Kirana's. */
export const Route = createFileRoute("/sponsor")({
  head: () => {
    const { meta, links } = pageHead({
      title: "Sponsor · Kirana UI",
      description:
        "Kirana UI is part of Kirana; sponsoring Kirana keeps both free and independent.",
      path: "/sponsor",
    })
    return {
      meta,
      links: [...links, { rel: "stylesheet", href: registryCss }],
    }
  },
  component: Sponsor,
})

function Sponsor() {
  return (
    <Page scene="golden-fields">
      <PageHero
        label="Sponsor"
        title={
          <>
            Keep it <Accent>independent.</Accent>
          </>
        }
        lede="Kirana UI is part of Kirana, built by the same people. Sponsoring Kirana supports both: the compiler, its installer and this registry."
        art={
          <ListArt
            title="Sponsor Kirana"
            note="4 channels"
            rows={[
              ["GitHub Sponsors", "01"],
              ["Open Collective", "02"],
              ["Polar", "03"],
              ["Invoice", "04"],
            ]}
          />
        }
        actions={
          <SecondaryCta
            render={
              <a href={KIRANA_SPONSORS} target="_blank" rel="noreferrer" />
            }
          >
            Sponsor Kirana
          </SecondaryCta>
        }
      />
      <PageSection
        number="01"
        label="How"
        title="Monthly or once, as a person or a company"
        lede="Kirana takes support through GitHub Sponsors, Open Collective, Polar or an invoice. Its sponsor page has each channel and its terms."
      >
        <CardGrid>
          <Card icon={FavouriteIcon} title="As a person" href={KIRANA_SPONSORS}>
            Monthly or once, through the channel that suits you.
          </Card>
          <Card
            icon={UserGroupIcon}
            title="As a company"
            href={KIRANA_SPONSORS}
          >
            A tier, with the visibility it buys, never features.
          </Card>
          <Card icon={Invoice01Icon} title="By invoice" href={KIRANA_SPONSORS}>
            For a company that pays against an invoice.
          </Card>
        </CardGrid>
      </PageSection>
    </Page>
  )
}
