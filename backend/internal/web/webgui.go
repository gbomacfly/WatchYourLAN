package web

import (
	"embed"
	"html/template"
	"log/slog"
	"net"
	"net/http"
	"os"
	"strings"

	"github.com/gbomacfly/WatchYourLAN/internal/api"
	"github.com/gbomacfly/WatchYourLAN/internal/check"
	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/ingress"
	"github.com/gbomacfly/WatchYourLAN/internal/prometheus"
	"github.com/gin-gonic/gin"
)

// templFS - html templates
//
//go:embed templates/*
var templFS embed.FS

// pubFS - public folder
//
//go:embed public/*
var pubFS embed.FS

// Gui - start web server
func Gui() {
	const (
		colorCyan  = "\033[36m"
		colorReset = "\033[0m"
	)

	file, err := pubFS.ReadFile("public/version")
	check.IfError(err)
	conf.AppConfig.Version = string(file)[8:]

	address := net.JoinHostPort(strings.Trim(conf.AppConfig.Host, "[]"), conf.AppConfig.Port)

	slog.Info(colorCyan + "\n=================================== " +
		"\n  WatchYourLAN Version: " + conf.AppConfig.Version +
		"\n  Config dir: " + conf.AppConfig.DirPath +
		"\n  Default DB: " + conf.AppConfig.UseDB +
		"\n  Log level: " + conf.AppConfig.LogLevel +
		"\n  Web GUI: http://" + address +
		"\n=================================== " + colorReset)

	gin.SetMode(gin.ReleaseMode)
	router := gin.New()
	router.Use(gin.Recovery())

	// Has to come before the routes
	if ingress.Only(ingress.OptionsFile) {
		slog.Info("The web GUI can only be opened in Home Assistant, direct access is off")
		router.Use(onlyIngress)
	}

	templ := template.Must(template.New("").ParseFS(templFS, "templates/*"))
	router.SetHTMLTemplate(templ) // templates

	router.StaticFS("/fs/", http.FS(pubFS)) // public

	router.GET("/", indexHandler)          // index.go
	router.GET("/config", indexHandler)    // index.go
	router.GET("/config/", indexHandler)   // index.go
	router.GET("/history", indexHandler)   // index.go
	router.GET("/history/", indexHandler)  // index.go
	router.GET("/ips", indexHandler)       // index.go
	router.GET("/ips/", indexHandler)      // index.go
	router.GET("/host/*any", indexHandler) // index.go
	router.GET("/metrics", prometheus.Handler())

	api.Routes(router)

	// Only returns if it failed, for example because the port is in use
	err = router.Run(address)
	slog.Error("Web GUI stopped", "address", address, "error", err)
	os.Exit(1)
}
