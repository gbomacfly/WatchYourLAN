package conf

import (
	"strings"

	"github.com/spf13/viper"

	"github.com/gbomacfly/WatchYourLAN/internal/check"
	"github.com/gbomacfly/WatchYourLAN/internal/ifacecolor"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

func read(path string) (config models.Conf) {

	viper.SetDefault("HOST", "0.0.0.0")
	viper.SetDefault("PORT", "8840")
	viper.SetDefault("THEME", "sand")
	viper.SetDefault("COLOR", "dark")
	viper.SetDefault("UI_LANGUAGE", "auto")
	viper.SetDefault("NODEPATH", "")
	viper.SetDefault("LOG_LEVEL", "info")
	viper.SetDefault("ARP_ARGS", "")
	viper.SetDefault("ARP_STRS_JOINED", "")
	viper.SetDefault("IFACES", "")
	viper.SetDefault("MAC_VENDORS", "")
	viper.SetDefault("IFACE_COLORS", "")
	viper.SetDefault("TIMEOUT", 120)
	viper.SetDefault("TRIM_HIST", 48)
	viper.SetDefault("TRIM_OFFLINE", 0)
	viper.SetDefault("SHOUTRRR_URL", "")
	viper.SetDefault("GUI_URL", "")

	viper.SetDefault("USE_DB", "sqlite")
	viper.SetDefault("PG_CONNECT", "")

	viper.SetDefault("INFLUX_ENABLE", false)

	viper.SetDefault("PROMETHEUS_ENABLE", false)

	viper.SetConfigFile(path)
	viper.SetConfigType("yaml")
	err := viper.ReadInConfig()
	check.IfError(err)

	viper.AutomaticEnv() // Get ENVIRONMENT variables

	config.Host = viper.GetString("HOST")
	config.Port = viper.GetString("PORT")
	config.Theme = viper.GetString("THEME")
	config.Color = viper.GetString("COLOR")
	config.Language = ValidLanguage(viper.GetString("UI_LANGUAGE"))
	config.NodePath = viper.GetString("NODEPATH")
	config.LogLevel = viper.GetString("LOG_LEVEL")
	config.ArpArgs = viper.GetString("ARP_ARGS")
	config.ArpStrs = viper.GetStringSlice("ARP_STRS")
	config.Ifaces = viper.GetString("IFACES")
	config.MacVendors = viper.GetString("MAC_VENDORS")
	config.IfaceColors = ifacecolor.Clean(viper.GetString("IFACE_COLORS"))
	config.Timeout = viper.GetInt("TIMEOUT")
	if config.Timeout < 1 { // not a number
		config.Timeout = 120
	}
	config.TrimHist = viper.GetInt("TRIM_HIST")
	config.TrimOffline = viper.GetInt("TRIM_OFFLINE")
	config.ShoutURL = viper.GetString("SHOUTRRR_URL")
	config.GuiURL = viper.GetString("GUI_URL")

	config.UseDB = viper.GetString("USE_DB")
	config.PGConnect = viper.GetString("PG_CONNECT")

	config.InfluxEnable = viper.GetBool("INFLUX_ENABLE")
	config.InfluxSkipTLS = viper.GetBool("INFLUX_SKIP_TLS")
	config.InfluxAddr = viper.GetString("INFLUX_ADDR")
	config.InfluxToken = viper.GetString("INFLUX_TOKEN")
	config.InfluxOrg = viper.GetString("INFLUX_ORG")
	config.InfluxBucket = viper.GetString("INFLUX_BUCKET")

	config.PrometheusEnable = viper.GetBool("PROMETHEUS_ENABLE")

	joined := viper.GetString("ARP_STRS_JOINED")
	if joined != "" {
		config.ArpStrs = []string{}
		for _, s := range strings.Split(joined, ",") {
			if s = strings.TrimSpace(s); s != "" {
				config.ArpStrs = append(config.ArpStrs, s)
			}
		}
	}

	return config
}
