<script setup lang="ts">
import { css } from "@kirana-style/core"

import IconPlaceholder from "../../../icons/IconPlaceholder.vue"
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "../ui/timeline"
import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  timeline: css({ maxWidth: containerSize.sm }),
}

const EVENTS = [
  {
    title: "Branch created",
    description: "release/1.2 from main.",
    time: "2026-11-10",
    label: "10 Nov",
    icon: {
      lucide: "GitBranchIcon",
      tabler: "IconGitBranch",
      hugeicons: "GitBranchIcon",
      phosphor: "GitBranchIcon",
      remixicon: "RiGitBranchLine",
    },
  },
  {
    title: "Changes pushed",
    description: "Twelve commits, with the new search.",
    time: "2026-11-12",
    label: "12 Nov",
    icon: {
      lucide: "GitCommitHorizontalIcon",
      tabler: "IconGitCommit",
      hugeicons: "GitCommitIcon",
      phosphor: "GitCommitIcon",
      remixicon: "RiGitCommitLine",
    },
  },
  {
    title: "Pull request merged",
    description: "Reviewed and approved by two people.",
    time: "2026-11-14",
    label: "14 Nov",
    icon: {
      lucide: "GitForkIcon",
      tabler: "IconGitFork",
      hugeicons: "GitForkIcon",
      phosphor: "GitForkIcon",
      remixicon: "RiGitForkLine",
    },
  },
  {
    title: "Tagged v1.2.0",
    description: "The release notes were published.",
    time: "2026-11-15",
    label: "15 Nov",
    icon: {
      lucide: "TagIcon",
      tabler: "IconTag",
      hugeicons: "Tag01Icon",
      phosphor: "TagIcon",
      remixicon: "RiPriceTag3Line",
    },
  },
  {
    title: "Deployed",
    description: "Live on every server.",
    time: "2026-11-16",
    label: "16 Nov",
    icon: {
      lucide: "ServerIcon",
      tabler: "IconServer",
      hugeicons: "ServerStackIcon",
      phosphor: "HardDrivesIcon",
      remixicon: "RiHardDriveLine",
    },
  },
]
</script>

<template>
  <div :sx="page.example">
    <Timeline aria-label="Release" :sx="styles.timeline">
      <TimelineItem v-for="event in EVENTS" :key="event.title">
        <TimelineMarker
          ><IconPlaceholder
            v-if="event.icon.lucide === 'GitBranchIcon'"
            lucide="GitBranchIcon"
            tabler="IconGitBranch"
            hugeicons="GitBranchIcon"
            phosphor="GitBranchIcon"
            remixicon="RiGitBranchLine" />
          <IconPlaceholder
            v-else-if="event.icon.lucide === 'GitCommitHorizontalIcon'"
            lucide="GitCommitHorizontalIcon"
            tabler="IconGitCommit"
            hugeicons="GitCommitIcon"
            phosphor="GitCommitIcon"
            remixicon="RiGitCommitLine" />
          <IconPlaceholder
            v-else-if="event.icon.lucide === 'GitForkIcon'"
            lucide="GitForkIcon"
            tabler="IconGitFork"
            hugeicons="GitForkIcon"
            phosphor="GitForkIcon"
            remixicon="RiGitForkLine" />
          <IconPlaceholder
            v-else-if="event.icon.lucide === 'TagIcon'"
            lucide="TagIcon"
            tabler="IconTag"
            hugeicons="Tag01Icon"
            phosphor="TagIcon"
            remixicon="RiPriceTag3Line" />
          <IconPlaceholder
            v-else-if="event.icon.lucide === 'ServerIcon'"
            lucide="ServerIcon"
            tabler="IconServer"
            hugeicons="ServerStackIcon"
            phosphor="HardDrivesIcon"
            remixicon="RiHardDriveLine"
        /></TimelineMarker>
        <TimelineContent>
          <TimelineTitle>{{ event.title }}</TimelineTitle>
          <TimelineDescription>{{ event.description }}</TimelineDescription>
          <TimelineTime :datetime="event.time">{{ event.label }}</TimelineTime>
        </TimelineContent>
      </TimelineItem>
    </Timeline>
  </div>
</template>
