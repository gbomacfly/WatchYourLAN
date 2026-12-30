package guiurl

import "testing"

func TestLink(t *testing.T) {
	own := []string{"192.168.1.20/24", "10.0.0.2/8"}

	tests := map[string]struct {
		server Server
		id     int
		want   string
	}{
		"automatic":            {Server{Host: "0.0.0.0", Port: "8840", Addresses: own}, 12, "http://192.168.1.20:8840/host/12"},
		"without a host":       {Server{Host: "0.0.0.0", Port: "8840", Addresses: own}, 0, "http://192.168.1.20:8840/"},
		"no listen address":    {Server{Port: "80", Addresses: own}, 1, "http://192.168.1.20:80/host/1"},
		"all IPv6 addresses":   {Server{Host: "[::]", Port: "8840", Addresses: own}, 1, "http://192.168.1.20:8840/host/1"},
		"one listen address":   {Server{Host: "10.0.0.2", Port: "8840", Addresses: own}, 1, "http://10.0.0.2:8840/host/1"},
		"only this device":     {Server{Host: "127.0.0.1", Port: "8840", Addresses: own}, 1, ""},
		"unknown address":      {Server{Host: "0.0.0.0", Port: "8840"}, 1, ""},
		"from the settings":    {Server{URL: " https://wyl.example.com/lan/ ", Host: "127.0.0.1", Port: "8840"}, 7, "https://wyl.example.com/lan/host/7"},
		"without a scheme":     {Server{URL: "nas.local:8840"}, 7, "http://nas.local:8840/host/7"},
		"only Home Assistant":  {Server{Host: "0.0.0.0", Port: "8840", Addresses: own, OnlyIngress: true}, 1, ""},
		"Home Assistant panel": {Server{URL: "https://ha.example.com/app/wyl", OnlyIngress: true}, 1, "https://ha.example.com/app/wyl"},
	}

	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			if got := test.server.Link(test.id); got != test.want {
				t.Errorf("got %q, want %q", got, test.want)
			}
		})
	}
}
