import { t } from "../../functions/i18n";
import { apiPath } from "../../functions/api"
import { appConfig } from "../../functions/exports"
import { cardBodyClass, cardClass, cardHeaderClass, checkboxClass, inputClass, labelClass, primaryBtnClass } from "./formStyles"

function Influx() {

  return (
    <div class={cardClass}>
      <div class={cardHeaderClass}>{t("influxConfig")}</div>
      <div class={cardBodyClass}>
        <form action={apiPath + '/api/config_influx/'} method="post" class="space-y-4">
          <label class="flex items-center gap-2">
            {appConfig().InfluxEnable
              ? <input type="checkbox" name="enable" checked class={checkboxClass}></input>
              : <input type="checkbox" name="enable" class={checkboxClass}></input>
            }
            <span class={labelClass + " mb-0"}>{t("enable")}</span>
          </label>
          <div>
            <label class={labelClass} for="addr">{t("address")}</label>
            <input id="addr" name="addr" type="text" class={inputClass} value={appConfig().InfluxAddr}></input>
          </div>
          <div>
            <label class={labelClass} for="token">{t("token")}</label>
            <input id="token" name="token" type="text" class={inputClass} value={appConfig().InfluxToken}></input>
          </div>
          <div>
            <label class={labelClass} for="org">{t("org")}</label>
            <input id="org" name="org" type="text" class={inputClass} value={appConfig().InfluxOrg}></input>
          </div>
          <div>
            <label class={labelClass} for="bucket">{t("bucket")}</label>
            <input id="bucket" name="bucket" type="text" class={inputClass} value={appConfig().InfluxBucket}></input>
          </div>
          <label class="flex items-center gap-2">
            {appConfig().InfluxSkipTLS
              ? <input type="checkbox" name="skip" checked class={checkboxClass}></input>
              : <input type="checkbox" name="skip" class={checkboxClass}></input>
            }
            <span class={labelClass + " mb-0"}>{t("skipTls")}</span>
          </label>
          <div class="pt-1">
            <button type="submit" class={primaryBtnClass}>{t("save")}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Influx
