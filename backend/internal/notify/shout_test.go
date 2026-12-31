package notify

import (
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gbomacfly/WatchYourLAN/internal/conf"
)

func TestTest(t *testing.T) {
	old := conf.AppConfig.ShoutURL
	t.Cleanup(func() { conf.AppConfig.ShoutURL = old })

	var body string
	status := http.StatusOK
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		data, _ := io.ReadAll(r.Body)
		body = string(data)
		w.WriteHeader(status)
		_, _ = w.Write([]byte("{}"))
	}))
	defer server.Close()

	conf.AppConfig.ShoutURL = ""
	if err := Test(); !errors.Is(err, ErrNoURL) {
		t.Errorf("without a URL: got %v, want %v", err, ErrNoURL)
	}

	conf.AppConfig.ShoutURL = "ntfy://" + strings.TrimPrefix(server.URL, "http://") + "/topic?scheme=http"
	if err := Test(); err != nil {
		t.Errorf("working service: %v", err)
	}
	if !strings.Contains(body, "Notifications from WatchYourLAN work.") {
		t.Errorf("the service got %q", body)
	}

	status = http.StatusForbidden
	if err := Test(); err == nil {
		t.Error("a refused notification must return an error")
	}

	conf.AppConfig.ShoutURL = "nonsense"
	if err := Test(); err == nil {
		t.Error("an invalid URL must return an error")
	}
}
