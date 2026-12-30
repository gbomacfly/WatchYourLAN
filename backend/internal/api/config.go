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

// Not the Referer header, because Home Assistant tells browsers not to send it
// The page shows what was saved: "settings", or "scan" if this also started a scan.
func backToConfig(c *gin.Context, saved string) {
	c.Redirect(http.StatusFound, basepath.Of(c.Request)+"/config?saved="+saved)
}

func saveConfigHandler(c *gin.Context) {

	conf.AppConfig.Host = c.PostForm("host")
	conf.AppConfig.Port = c.PostForm("port")
	conf.AppConfig.Theme = c.PostForm("theme")
	conf.AppConfig.Color = c.PostForm("color")

	// Only touch this when it was sent, so clients that don't know the field can't reset it
	if language, ok := c.GetPostForm("language"); ok {
		conf.AppConfig.Language = conf.ValidLanguage(language)
	}

	conf.AppConfig.NodePath = c.PostForm("node")
	conf.AppConfig.ShoutURL = c.PostForm("shout")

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

	conf.AppConfig.LogLevel = c.PostForm("log")
	conf.AppConfig.ArpArgs = c.PostForm("arpargs")
	conf.AppConfig.Ifaces = c.PostForm("ifaces")

	// Only touch this when it was sent, so clients that don't know the field can't wipe it
	if macVendors, ok := c.GetPostForm("macvendors"); ok {
		conf.AppConfig.MacVendors = strings.TrimSpace(strings.ReplaceAll(macVendors, "\r\n", "\n"))
	}

	if ifaceColors, ok := c.GetPostForm("ifacecolors"); ok {
		conf.AppConfig.IfaceColors = ifacecolor.Clean(ifaceColors)
	}

	useDB := c.PostForm("usedb")
	pgConnect := c.PostForm("pgconnect")

	if useDB != conf.AppConfig.UseDB || pgConnect != conf.AppConfig.PGConnect {
		conf.AppConfig.UseDB = c.PostForm("usedb")
		conf.AppConfig.PGConnect = c.PostForm("pgconnect")
		gdb.Connect()
	}

	timeout := c.PostForm("timeout")
	trimHist := c.PostForm("trim")
	conf.AppConfig.Timeout, _ = strconv.Atoi(timeout)
	conf.AppConfig.TrimHist, _ = strconv.Atoi(trimHist)

	// Only touch this when it was sent, so clients that don't know the field can't reset it.
	// Empty or invalid means 0, so nothing is removed by accident.
	if trimOffline, ok := c.GetPostForm("trimoffline"); ok {
		conf.AppConfig.TrimOffline, _ = strconv.Atoi(trimOffline)
	}

	arpStrs := c.PostFormArray("arpstrs")
	conf.AppConfig.ArpStrs = []string{}
	for _, s := range arpStrs {
		if s != "" {
			conf.AppConfig.ArpStrs = append(conf.AppConfig.ArpStrs, s)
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
