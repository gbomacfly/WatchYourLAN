import { rich, t } from "../../functions/i18n"
import { cardBodyClass, cardClass, cardHeaderClass } from "./formStyles"

const linkClass = "text-brand-600 dark:text-brand-400 underline hover:no-underline";

function Donate() {

  return (
    <div class={cardClass}>
      <h2 class={cardHeaderClass}>{t("supportTitle")}</h2>
      <div class={cardBodyClass + " text-sm text-slate-600 dark:text-slate-300"}>
        <p>{rich("supportText", {
          aceberg: () => <a href="https://github.com/aceberg" target="_blank" class={linkClass}>aceberg</a>,
          donation: () => <a href="https://github.com/aceberg#donate" target="_blank" class={linkClass}>{t("donation")}</a>,
        })}</p>
      </div>
    </div>
  )
}

export default Donate
