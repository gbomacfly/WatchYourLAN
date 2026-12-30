package api

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"

	"github.com/gbomacfly/WatchYourLAN/internal/basepath"
	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/gdb"
	"github.com/gbomacfly/WatchYourLAN/internal/ifacecolor"
	"github.com/gbomacfly/WatchYourLAN/internal/routines"
)

// backToConfig shows the config page again, with a note about what was saved: "settings", or
// "scan" if this also started a scan. The Referer header can't be used for the way back,
// because Home Assistant tells browsers not to send it.
func backToConfig(c *gin.Context, saved string) {
	c.Redirect(http.StatusFound, basepath.Of(c.Request)+"/config?saved="+saved)
}

// setText changes a setting to the value from the form. If the field was not sent at all, for
// example by a client that doesn't know it, the setting stays as it is.
func setText(c *gin.Context, field string, setting *string) {
	if value, ok := c.GetPostForm(field); ok {
		*setting = strings.TrimSpace(value)
	}
}

func saveConfigHandler(c *gin.Context) {

	setText(c, "host", &conf.AppConfig.Host)
	setText(c, "theme", &conf.AppConfig.Theme)
	setText(c, "color", &conf.AppConfig.Color)
	setText(c, "node", &conf.AppConfig.NodePath)
	setText(c, "shout", &conf.AppConfig.ShoutURL)
	setText(c, "guiurl", &conf.AppConfig.GuiURL)
	if language, ok := c.GetPostForm("language"); ok {
		conf.AppConfig.Language = conf.ValidLanguage(language)
	}

	// With an invalid port, the web GUI would not start again
	if port, err := strconv.Atoi(c.PostForm("port")); err == nil && port > 0 && port < 65536 {
		conf.AppConfig.Port = strconv.Itoa(port)
	}

	conf.Write(conf.AppConfig)

	backToConfig(c, "settings")
}

func setColorHandler(c *gin.Context) {
	color := c.Param("color")

	if color != "light" && color != "dark" && color != "system" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid color, expected light, dark or system"})
		return
	}

	conf.AppConfig.Color = color
	conf.Write(conf.AppConfig)

	c.JSON(http.StatusOK, gin.H{"color": color})
}

func saveSettingsHandler(c *gin.Context) {

	setText(c, "log", &conf.AppConfig.LogLevel)
	setText(c, "arpargs", &conf.AppConfig.ArpArgs)
	setText(c, "ifaces", &conf.AppConfig.Ifaces)
	setText(c, "macvendors", &conf.AppConfig.MacVendors)
	conf.AppConfig.MacVendors = strings.ReplaceAll(conf.AppConfig.MacVendors, "\r\n", "\n")

	if ifaceColors, ok := c.GetPostForm("ifacecolors"); ok {
		conf.AppConfig.IfaceColors = ifacecolor.Clean(ifaceColors)
	}

	useDB, pgConnect := conf.AppConfig.UseDB, conf.AppConfig.PGConnect
	setText(c, "usedb", &conf.AppConfig.UseDB)
	setText(c, "pgconnect", &conf.AppConfig.PGConnect)
	if useDB != conf.AppConfig.UseDB || pgConnect != conf.AppConfig.PGConnect {
		gdb.Connect()
	}

	// A time of 0 would mean scanning all the time, or removing the whole history
	conf.AppConfig.Timeout = atLeast(1, c.PostForm("timeout"), conf.AppConfig.Timeout) // functions.go
	conf.AppConfig.TrimHist = atLeast(1, c.PostForm("trim"), conf.AppConfig.TrimHist)

	// Only touch this when it was sent, so clients that don't know the field can't reset it.
	// Empty or invalid means 0, so nothing is removed by accident.
	if trimOffline, ok := c.GetPostForm("trimoffline"); ok {
		conf.AppConfig.TrimOffline, _ = strconv.Atoi(trimOffline)
	}

	if arpStrs, ok := c.GetPostFormArray("arpstrs"); ok {
		conf.AppConfig.ArpStrs = []string{}
		for _, s := range arpStrs {
			if s = strings.TrimSpace(s); s != "" {
				conf.AppConfig.ArpStrs = append(conf.AppConfig.ArpStrs, s)
			}
		}
	}

	conf.Write(conf.AppConfig)

	routines.ScanRestart()

	backToConfig(c, "scan")
}

func saveInfluxHandler(c *gin.Context) {

	conf.AppConfig.InfluxAddr = c.PostForm("addr")
	conf.AppConfig.InfluxToken = c.PostForm("token")
	conf.AppConfig.InfluxOrg = c.PostForm("org")
	conf.AppConfig.InfluxBucket = c.PostForm("bucket")

	enable := c.PostForm("enable")
	skip := c.PostForm("skip")
	conf.AppConfig.InfluxEnable = enable == "on"
	conf.AppConfig.InfluxSkipTLS = skip == "on"

	conf.Write(conf.AppConfig)

	backToConfig(c, "settings")
}

func savePrometheusHandler(c *gin.Context) {
	enable := c.PostForm("enable")

	conf.AppConfig.PrometheusEnable = enable == "on"

	conf.Write(conf.AppConfig)

	backToConfig(c, "settings")
}
