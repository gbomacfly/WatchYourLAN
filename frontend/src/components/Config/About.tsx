import { createSignal, For, JSX, onMount } from "solid-js";
import { docsUrl, rich, t } from "../../functions/i18n";
import { apiGetVersion, basePath } from "../../functions/api"
import { cardBodyClass, cardClass, cardHeaderClass } from "./formStyles"

function About() {

  const [version, setVersion] = createSignal('');
  const [link, setLink] = createSignal('');

  onMount(async () => {
    const v = await apiGetVersion();
    setVersion(v);
    setLink("https://github.com/gbomacfly/WatchYourLAN/releases/tag/v"+v);
  });

  const Link = (props: { href: string, children: JSX.Element }) =>
    <a href={props.href} target="_blank" class="text-brand-600 dark:text-brand-400 underline hover:no-underline">{props.children}</a>;
  const code = (text: string) => () => <code class="px-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">{text}</code>;
  const docs = () => <Link href={docsUrl("VLAN_ARP_SCAN.html")}>{t("docsLink")}</Link>;

  const rows = (): [string, JSX.Element][] => [
    [t("aboutSwagger"), <Link href={basePath + "/swagger/index.html"}>/swagger/index.html</Link>],
    [t("shoutrrrUrl"), rich("aboutShoutrrr", { link: () => <Link href="https://shoutrrr.nickfedor.com/services/overview/">{t("aboutShoutrrrLink")}</Link> })],
    [t("interfaces"), t("aboutInterfaces")],
    [t("timeout"), t("aboutTimeout")],
    [t("arpArgs"), rich("aboutArpArgs", { arpScan: code("arp-scan"), example: code("-r 1"), debug: code("debug"), docs })],
    [t("arpStrings"), rich("aboutArpStrings", { vlans: code("vlans"), docker0: code("docker0"), docs })],
    [t("trimHistory"), t("aboutTrim")],
    [t("pgConnect"), rich("aboutPg", {
      example: code("postgres://username:password@192.168.0.1:5432/dbname?sslmode=disable"),
      link: () => <Link href="https://pkg.go.dev/github.com/lib/pq#hdr-Connection_String_Parameters">{t("aboutPgLink")}</Link>,
    })],
  ];

  return (
    <div class={cardClass}>
      <h2 class={cardHeaderClass}>
        {t("about")} (<a href={link()} target="_blank" class="text-brand-600 dark:text-brand-400 underline hover:no-underline">{version()}</a>)
      </h2>
      <div class={cardBodyClass}>
        <dl class="space-y-3 text-sm">
          <For each={rows()}>{([term, desc]) => (
            <div>
              <dt class="font-semibold text-slate-700 dark:text-slate-200">{term}</dt>
              <dd class="text-slate-500 dark:text-slate-400 mt-0.5">{desc}</dd>
            </div>
          )}</For>
        </dl>
      </div>
    </div>
  )
}

export default About
