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
const TIERS = `${KIRANA_SPONSORS}#tiers`
const COMPANIES = `${KIRANA_SPONSORS}#companies`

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
            note="2 ways"
            rows={[
              ["GitHub Sponsors", "By card"],
              ["sponsor@kirana.style", "By invoice"],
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
        lede="By card through GitHub Sponsors, or by invoice for a company that pays another way. Kirana's sponsor page has the tiers, the terms and what is open today."
      >
        <CardGrid>
          <Card icon={FavouriteIcon} title="As a person" href={TIERS}>
            Monthly or once, by card, from $5 a month.
          </Card>
          <Card icon={UserGroupIcon} title="As a company" href={TIERS}>
            A tier, with the visibility it buys, never features.
          </Card>
          <Card icon={Invoice01Icon} title="By invoice" href={COMPANIES}>
            Write to sponsor@kirana.style with the tier and how your company
            pays.
          </Card>
        </CardGrid>
      </PageSection>
    </Page>
  )
}
