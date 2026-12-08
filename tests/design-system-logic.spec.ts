import { expect, test } from "@playwright/test";
import { THEME_PRESETS, parseThemeConfig, serializeThemeConfig, themeVariables, contrastRatio } from "../src/lib/theme-config";
import { discoveryEntries, filterDiscovery, discoveryHref } from "../src/lib/discovery-groups";

test("all theme presets round trip JSON and flat YAML", () => {
  for (const theme of Object.values(THEME_PRESETS)) {
    for (const format of ["json","yaml"] as const)
      expect(parseThemeConfig(serializeThemeConfig(theme,format),format)).toEqual(theme);
    expect(contrastRatio(theme.text,theme.background)).toBeGreaterThan(4.5);
    expect(themeVariables(theme)["--obs-accent"]).toBe(theme.accent);
    expect(themeVariables(theme)["--hx-radius"]).toBe(theme.radius+"px");
  }
});

test("invalid theme configs are rejected", () => {
  const theme=THEME_PRESETS.steel;
  for (const invalid of [{...theme,accent:"url(x)"},{...theme,radius:-1},{...theme,motion:"true"},{...theme,unknown:1}])
    expect(()=>parseThemeConfig(JSON.stringify(invalid),"json")).toThrow();
  expect(()=>parseThemeConfig(serializeThemeConfig(theme,"yaml")+"mode: dark\n","yaml")).toThrow("Duplicate");
  expect(()=>parseThemeConfig("mode: dark\n","yaml")).toThrow();
});

test("functional discovery combines graphics and conventional UI",()=>{
  const entries=discoveryEntries([
    {slug:"navigation",name:"TacticalNavigation",category:"core",summary:{tr:"Dikey sidebar, yatay navbar",en:"Vertical sidebar, horizontal navbar"}},
    {slug:"line-chart",name:"TacticalLineChart",category:"charts",summary:{tr:"Çizgi grafiği",en:"Line chart"}}
  ],[{slug:"circular-spectrum",name:"Spectrum",category:"radial",summary:{tr:"Frekans",en:"Frequency"}}]);
  expect(filterDiscovery(entries,"navbar","all").map(e=>e.slug)).toEqual(["navigation"]);
  expect(filterDiscovery(entries,"","charts")).toHaveLength(2);
  expect(discoveryHref("en",entries[2])).toBe("/en/docs/components/graphics/circular-spectrum");
});
