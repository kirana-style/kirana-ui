import { createSignal } from "solid-js"
import { css } from "@kirana-style/core"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarTrigger,
} from "../ui/menubar"
import { space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

export default function MenubarRadio() {
  const styles = {
    w72: css({ width: { "*": null, base: space[72] } }),
  }

  const [user, setUser] = createSignal("benoit")

  const [theme, setTheme] = createSignal("system")

  return (
    <div sx={page.example}>
      <Menubar sx={styles.w72}>
        <MenubarMenu>
          <MenubarTrigger>Profiles</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup
              value={user()}
              onValueChange={(details: { value: ReturnType<typeof user> }) =>
                setUser(details.value)
              }
            >
              <MenubarRadioItem value="andy">Andy</MenubarRadioItem>
              <MenubarRadioItem value="benoit">Benoit</MenubarRadioItem>
              <MenubarRadioItem value="luis">Luis</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarItem inset>Edit...</MenubarItem>
            <MenubarItem inset>Add Profile...</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Theme</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup
              value={theme()}
              onValueChange={(details: { value: ReturnType<typeof theme> }) =>
                setTheme(details.value)
              }
            >
              <MenubarRadioItem value="light">Light</MenubarRadioItem>
              <MenubarRadioItem value="dark">Dark</MenubarRadioItem>
              <MenubarRadioItem value="system">System</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}
