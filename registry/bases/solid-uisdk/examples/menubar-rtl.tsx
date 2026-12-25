import { DirectionProvider } from "../ui/direction"
import { createSignal } from "solid-js"
import { useTranslation } from "../components/language-selector"
import type { Translations } from "../components/language-selector"
import { css } from "@kirana-style/core"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "../ui/menubar"
import { space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

export default function MenubarRtl() {
  const styles = {
    menubar: css({
      width: { "*": null, base: space[72] },
    }),
    menubarContent: css({
      width: { "*": null, base: space[44] },
    }),
  }

  const translations: Translations = {
    en: {
      dir: "ltr",
      values: {
        file: "File",
        newTab: "New Tab",
        newWindow: "New Window",
        newIncognitoWindow: "New Incognito Window",
        share: "Share",
        emailLink: "Email link",
        messages: "Messages",
        notes: "Notes",
        print: "Print...",
        edit: "Edit",
        undo: "Undo",
        redo: "Redo",
        find: "Find",
        searchTheWeb: "Search the web",
        findItem: "Find...",
        findNext: "Find Next",
        findPrevious: "Find Previous",
        cut: "Cut",
        copy: "Copy",
        paste: "Paste",
        view: "View",
        bookmarksBar: "Bookmarks Bar",
        fullUrls: "Full URLs",
        reload: "Reload",
        forceReload: "Force Reload",
        toggleFullscreen: "Toggle Fullscreen",
        hideSidebar: "Hide Sidebar",
        profiles: "Profiles",
        andy: "Andy",
        benoit: "Benoit",
        luis: "Luis",
        editProfile: "Edit...",
        addProfile: "Add Profile...",
      },
    },
    ar: {
      dir: "rtl",
      values: {
        file: "ملف",
        newTab: "علامة تبويب جديدة",
        newWindow: "نافذة جديدة",
        newIncognitoWindow: "نافذة التصفح المتخفي الجديدة",
        share: "مشاركة",
        emailLink: "رابط البريد الإلكتروني",
        messages: "الرسائل",
        notes: "الملاحظات",
        print: "طباعة...",
        edit: "تعديل",
        undo: "تراجع",
        redo: "إعادة",
        find: "بحث",
        searchTheWeb: "البحث على الويب",
        findItem: "بحث...",
        findNext: "البحث التالي",
        findPrevious: "البحث السابق",
        cut: "قص",
        copy: "نسخ",
        paste: "لصق",
        view: "عرض",
        bookmarksBar: "شريط الإشارات المرجعية",
        fullUrls: "عناوين URL الكاملة",
        reload: "إعادة تحميل",
        forceReload: "إعادة تحميل قسري",
        toggleFullscreen: "تبديل وضع ملء الشاشة",
        hideSidebar: "إخفاء الشريط الجانبي",
        profiles: "الملفات الشخصية",
        andy: "Andy",
        benoit: "Benoit",
        luis: "Luis",
        editProfile: "تعديل...",
        addProfile: "إضافة ملف شخصي...",
      },
    },
    he: {
      dir: "rtl",
      values: {
        file: "קובץ",
        newTab: "כרטיסייה חדשה",
        newWindow: "חלון חדש",
        newIncognitoWindow: "חלון גלישה בסתר חדש",
        share: "שתף",
        emailLink: "קישור אימייל",
        messages: "הודעות",
        notes: "הערות",
        print: "הדפס...",
        edit: "ערוך",
        undo: "בטל",
        redo: "בצע שוב",
        find: "מצא",
        searchTheWeb: "חפש באינטרנט",
        findItem: "מצא...",
        findNext: "מצא הבא",
        findPrevious: "מצא הקודם",
        cut: "גזור",
        copy: "העתק",
        paste: "הדבק",
        view: "תצוגה",
        bookmarksBar: "סרגל סימניות",
        fullUrls: "כתובות URL מלאות",
        reload: "רענן",
        forceReload: "רענן בכוח",
        toggleFullscreen: "החלף מסך מלא",
        hideSidebar: "הסתר סרגל צד",
        profiles: "פרופילים",
        andy: "Andy",
        benoit: "Benoit",
        luis: "Luis",
        editProfile: "ערוך...",
        addProfile: "הוסף פרופיל...",
      },
    },
  }

  const translation = useTranslation(translations, "ar")

  const [profile, setProfile] = createSignal("benoit")

  return (
    <DirectionProvider locale={translation.locale}>
      <div sx={page.example}>
        <Menubar sx={styles.menubar} dir={translation.dir}>
          <MenubarMenu>
            <MenubarTrigger>{translation.t.file}</MenubarTrigger>
            <MenubarContent
              dir={translation.dir}
              align={translation.dir === "rtl" ? "end" : "start"}
            >
              <MenubarGroup>
                <MenubarItem>
                  {translation.t.newTab} <MenubarShortcut>⌘T</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  {translation.t.newWindow}{" "}
                  <MenubarShortcut>⌘N</MenubarShortcut>
                </MenubarItem>
                <MenubarItem disabled>
                  {translation.t.newIncognitoWindow}
                </MenubarItem>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarSub>
                  <MenubarSubTrigger>{translation.t.share}</MenubarSubTrigger>
                  <MenubarSubContent
                    dir={translation.dir}
                    data-lang={
                      translation.dir === "rtl"
                        ? translation.language
                        : undefined
                    }
                  >
                    <MenubarGroup>
                      <MenubarItem>{translation.t.emailLink}</MenubarItem>
                      <MenubarItem>{translation.t.messages}</MenubarItem>
                      <MenubarItem>{translation.t.notes}</MenubarItem>
                    </MenubarGroup>
                  </MenubarSubContent>
                </MenubarSub>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarItem>
                  {translation.t.print} <MenubarShortcut>⌘P</MenubarShortcut>
                </MenubarItem>
              </MenubarGroup>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>{translation.t.edit}</MenubarTrigger>
            <MenubarContent
              dir={translation.dir}
              align={translation.dir === "rtl" ? "end" : "start"}
              data-lang={
                translation.dir === "rtl" ? translation.language : undefined
              }
            >
              <MenubarGroup>
                <MenubarItem>
                  {translation.t.undo} <MenubarShortcut>⌘Z</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  {translation.t.redo} <MenubarShortcut>⇧⌘Z</MenubarShortcut>
                </MenubarItem>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarSub>
                  <MenubarSubTrigger>{translation.t.find}</MenubarSubTrigger>
                  <MenubarSubContent
                    dir={translation.dir}
                    data-lang={
                      translation.dir === "rtl"
                        ? translation.language
                        : undefined
                    }
                  >
                    <MenubarGroup>
                      <MenubarItem>{translation.t.searchTheWeb}</MenubarItem>
                    </MenubarGroup>
                    <MenubarSeparator />
                    <MenubarGroup>
                      <MenubarItem>{translation.t.findItem}</MenubarItem>
                      <MenubarItem>{translation.t.findNext}</MenubarItem>
                      <MenubarItem>{translation.t.findPrevious}</MenubarItem>
                    </MenubarGroup>
                  </MenubarSubContent>
                </MenubarSub>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarItem>{translation.t.cut}</MenubarItem>
                <MenubarItem>{translation.t.copy}</MenubarItem>
                <MenubarItem>{translation.t.paste}</MenubarItem>
              </MenubarGroup>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>{translation.t.view}</MenubarTrigger>
            <MenubarContent
              sx={styles.menubarContent}
              dir={translation.dir}
              align={translation.dir === "rtl" ? "end" : "start"}
              data-lang={
                translation.dir === "rtl" ? translation.language : undefined
              }
            >
              <MenubarGroup>
                <MenubarCheckboxItem>
                  {translation.t.bookmarksBar}
                </MenubarCheckboxItem>
                <MenubarCheckboxItem checked>
                  {translation.t.fullUrls}
                </MenubarCheckboxItem>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarItem inset>
                  {translation.t.reload} <MenubarShortcut>⌘R</MenubarShortcut>
                </MenubarItem>
                <MenubarItem disabled inset>
                  {translation.t.forceReload}{" "}
                  <MenubarShortcut>⇧⌘R</MenubarShortcut>
                </MenubarItem>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarItem inset>
                  {translation.t.toggleFullscreen}
                </MenubarItem>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarItem inset>{translation.t.hideSidebar}</MenubarItem>
              </MenubarGroup>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>{translation.t.profiles}</MenubarTrigger>
            <MenubarContent
              dir={translation.dir}
              align={translation.dir === "rtl" ? "end" : "start"}
              data-lang={
                translation.dir === "rtl" ? translation.language : undefined
              }
            >
              <MenubarRadioGroup
                value={profile()}
                onValueChange={(details: {
                  value: ReturnType<typeof profile>
                }) => setProfile(details.value)}
              >
                <MenubarRadioItem value="andy">
                  {translation.t.andy}
                </MenubarRadioItem>
                <MenubarRadioItem value="benoit">
                  {translation.t.benoit}
                </MenubarRadioItem>
                <MenubarRadioItem value="Luis">
                  {translation.t.luis}
                </MenubarRadioItem>
              </MenubarRadioGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarItem inset>{translation.t.editProfile}</MenubarItem>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarItem inset>{translation.t.addProfile}</MenubarItem>
              </MenubarGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </div>
    </DirectionProvider>
  )
}
