import { rich, t } from "../../functions/i18n"
import { cardBodyClass, cardClass, cardHeaderClass } from "./formStyles"

const linkClass = "text-brand-600 dark:text-brand-400 hover:underline";

function Donate() {

  return (
    <div class={cardClass}>
      <div class={cardHeaderClass}>{t("supportTitle")}</div>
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
