package notify

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"os"

	"github.com/nicholas-fedor/shoutrrr"

	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/guiurl"
	"github.com/gbomacfly/WatchYourLAN/internal/ingress"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
	"github.com/gbomacfly/WatchYourLAN/internal/netifaces"
)

// Unknown - send message to log and shoutrrr, with a link to the page of the host
func Unknown(host models.Host) {

	msg := fmt.Sprintf("Unknown host found. Name: '%s', IP: '%s', MAC: '%s', Hw: '%s', Iface: '%s'", host.Name, host.IP, host.Mac, host.Hw, host.Iface)

	slog.Warn(msg)

	// shout already logs the error
	_ = shout(func(t texts, link, hostname string) message {
		return t.newHostMessage(host, link, hostname)
	}, host.ID)
}

// ErrNoURL - there is nowhere to send notifications to
var ErrNoURL = errors.New("no Shoutrrr URL is set")

// Test Shoutrrr notification. Returns why it could not be sent.
func Test() error {

	slog.Info("Sending test notification")

	if conf.AppConfig.ShoutURL == "" {
		return ErrNoURL
	}

	return shout(texts.testMessage, 0)
}

// shout - send a message to Shoutrrr, with a link to the host or, if the ID is 0, to the web GUI
func shout(build func(t texts, link, hostname string) message, hostID int) error {

	if conf.AppConfig.ShoutURL == "" {
		return nil
	}

	hostname, _ := os.Hostname()
	msg := build(textsFor(conf.AppConfig.Language), server().Link(hostID), hostname)
	text, params := msg.forService(conf.AppConfig.ShoutURL)

	err := shoutrrr.SendContext(context.Background(), conf.AppConfig.ShoutURL, text, params)
	if err != nil {
		slog.Error("Notification failed (shoutrrr)", "error", err)
	}

	return err
}

func server() guiurl.Server {
	server := guiurl.Server{
		URL:         conf.AppConfig.GuiURL,
		Host:        conf.AppConfig.Host,
		Port:        conf.AppConfig.Port,
		OnlyIngress: ingress.Only(ingress.OptionsFile),
	}
	for _, iface := range netifaces.List() {
		server.Addresses = append(server.Addresses, iface.Address)
	}

	return server
}
