package influx

import (
	"context"
	"crypto/tls"
	"log/slog"

	"github.com/influxdata/influxdb-client-go/v2"

	"github.com/gbomacfly/WatchYourLAN/internal/check"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

// Add - write the state of all hosts to InfluxDB2
func Add(appConfig models.Conf, hosts []models.Host) {

	if len(hosts) == 0 {
		return
	}

	client := influxdb2.NewClientWithOptions(appConfig.InfluxAddr, appConfig.InfluxToken,
		influxdb2.DefaultOptions().
			SetUseGZip(true).
			SetTLSConfig(&tls.Config{
				InsecureSkipVerify: appConfig.InfluxSkipTLS,
			}))
	defer client.Close()

	ctx := context.Background()
	if ping, err := client.Ping(ctx); !ping {
		slog.Error("Can't connect to InfluxDB server", "error", err)
		return
	}

	lines := make([]string, 0, len(hosts))
	for _, host := range hosts {
		lines = append(lines, line(host)) // line.go
	}

	writeAPI := client.WriteAPIBlocking(appConfig.InfluxOrg, appConfig.InfluxBucket)
	check.IfError(writeAPI.WriteRecord(ctx, lines...))
}
