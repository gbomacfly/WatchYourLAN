package gdb

import (
	"log"
	"log/slog"
	"os"
	"sync/atomic"
	"time"

	sqlite "github.com/aceberg/gorm-sqlite"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
	"gorm.io/gorm/schema"

	"github.com/gbomacfly/WatchYourLAN/internal/check"
	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

// The connection can be replaced while the scan uses it, see Connect
var current atomic.Pointer[gorm.DB]
var gormConf *gorm.Config

// Start working with DB
func Start() {
	newLogger := logger.New(
		log.New(os.Stdout, "\r\n", log.LstdFlags),
		logger.Config{
			SlowThreshold:             5 * time.Second,
			LogLevel:                  logger.Warn,
			IgnoreRecordNotFoundError: true,
			Colorful:                  true,
		},
	)
	gormConf = &gorm.Config{
		Logger: newLogger,
		NamingStrategy: schema.NamingStrategy{
			NoLowerCase: true,
			// So upper case Columns could work in both PostgreSQL and SQLite
		},
	}

	Connect()
}

// from starts a query on a table
func from(table string) *gorm.DB {
	return current.Load().Table(table)
}

// Connect - choose DB, connect and create or update its tables
func Connect() {

	if conf.AppConfig.UseDB == "postgres" {
		db, err := gorm.Open(postgres.Open(conf.AppConfig.PGConnect), gormConf)

		if err == nil {
			slog.Info("Connected to DB: PostgreSQL")
			use(db)
			return
		}
		slog.Error("PostgreSQL connection error:", "err", err)
		slog.Warn("Falling back to SQLite")
	}

	db, err := gorm.Open(sqlite.Open(conf.AppConfig.DBPath), gormConf)
	if err != nil {
		slog.Error("Can't open the DB", "path", conf.AppConfig.DBPath, "err", err)
		if current.Load() == nil {
			os.Exit(1)
		}
		return // keep using the old one
	}
	slog.Info("Connected to DB: SQLite")
	db.Exec("PRAGMA journal_mode = wal;")
	use(db)

	// SQLite allows only one writer at a time. With several connections, writing would
	// sometimes fail with "database is locked".
	if pool, err := db.DB(); !check.IfError(err) {
		pool.SetMaxOpenConns(1)
	}
	db.Exec("PRAGMA busy_timeout = 5000;") // other programs may use the file as well
}

func use(db *gorm.DB) {

	for _, table := range []string{"now", "history"} {
		check.IfError(db.Table(table).AutoMigrate(&models.Host{}))
	}
	current.Store(db)
}
