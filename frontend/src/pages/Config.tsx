import { t } from "../functions/i18n"
import About from "../components/Config/About"
import Basic from "../components/Config/Basic"
import Donate from "../components/Config/Donate"
import Influx from "../components/Config/Influx"
import Prometheus from "../components/Config/Prometheus"
import Saved from "../components/Config/Saved"
import Scan from "../components/Config/Scan"

function Config() {

  return (
    <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      <h1 class="sr-only">{t("config")}</h1>
      <Saved></Saved>
      <div class="space-y-4">
        <Basic></Basic>
        <Donate></Donate>
        <Scan></Scan>
      </div>
      <div class="space-y-4">
        <Influx></Influx>
        <Prometheus></Prometheus>
        <About></About>
      </div>
    </div>
  )
}

export default Config
