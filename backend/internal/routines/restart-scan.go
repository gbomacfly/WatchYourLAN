package routines

import (
	"log/slog"
	"sync"

	"github.com/gbomacfly/WatchYourLAN/internal/conf"
)

var (
	rescan    = make(chan struct{}, 1)
	startOnce sync.Once
)

// ScanRestart - start the scan routine, or make it scan again right away. If a scan is
// running, the next one starts when it has finished: two at the same time would add new
// hosts twice.
func ScanRestart() {

	slog.Info("Restarting scan routine")
	setLogLevel()

	select {
	case rescan <- struct{}{}:
	default: // already requested
	}

	startOnce.Do(func() { go scanLoop(rescan, scan) }) // scan-routine.go
}

func setLogLevel() {
	var level slog.Level

	slog.Info("Log level: " + conf.AppConfig.LogLevel)

	switch conf.AppConfig.LogLevel {
	case "debug":
		level = slog.LevelDebug
	case "info":
		level = slog.LevelInfo
	case "warn":
		level = slog.LevelWarn
	case "error":
		level = slog.LevelError
	default:
		slog.Error("Invalid log level. Setting default level INFO")
		level = slog.LevelInfo
	}
	slog.SetLogLoggerLevel(level)
}
