package prometheus

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
	"github.com/prometheus/client_golang/prometheus/promhttp"

	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

// Handler - display Prometheus metrics
func Handler() func(c *gin.Context) {
	h := promhttp.Handler()
	return func(c *gin.Context) {
		if !conf.AppConfig.PrometheusEnable {
			c.AbortWithStatus(http.StatusNotFound)
			return
		}
		h.ServeHTTP(c.Writer, c.Request)
	}
}

var up = promauto.NewGaugeVec(prometheus.GaugeOpts{
	Namespace: "watch_your_lan",
	Name:      "up",
	Help:      "Whether the host is up (1 for yes, 0 for no)",
}, []string{"ip", "iface", "name", "mac", "known"})

// Set replaces all metrics by those of the given hosts. So hosts that were removed, and old
// names or addresses, don't stay forever.
func Set(hosts []models.Host) {
	up.Reset()

	for _, host := range hosts {
		if host.Name == "" {
			host.Name = "unknown"
		}

		up.With(prometheus.Labels{
			"ip":    host.IP,
			"iface": host.Iface,
			"name":  host.Name,
			"mac":   host.Mac,
			"known": strconv.Itoa(host.Known),
		}).Set(float64(host.Now))
	}
}
