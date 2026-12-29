package basepath

import (
	"net/http"
	"testing"
)

func TestOf(t *testing.T) {
	tests := []struct {
		name, header, value, want string
	}{
		{"no header", "X-Other", "/x", ""},
		{"ingress", "X-Ingress-Path", "/api/hassio_ingress/aB3_x-9", "/api/hassio_ingress/aB3_x-9"},
		{"prefix", "X-Forwarded-Prefix", "/lan", "/lan"},
		{"slash at the end", "X-Forwarded-Prefix", "/lan/", "/lan"},
		{"only a slash", "X-Forwarded-Prefix", "/", ""},
		{"other server", "X-Forwarded-Prefix", "//example.com", ""},
		{"full address", "X-Forwarded-Prefix", "https://example.com", ""},
		{"backslash", "X-Forwarded-Prefix", `/\example.com`, ""},
		{"parent folder", "X-Forwarded-Prefix", "/a/../b", ""},
		{"html", "X-Forwarded-Prefix", `/"><script>`, ""},
		{"no slash at the start", "X-Forwarded-Prefix", "lan", ""},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			r := &http.Request{Header: http.Header{}}
			r.Header.Set(tt.header, tt.value)
			if got := Of(r); got != tt.want {
				t.Errorf("Of() = %q, want %q", got, tt.want)
			}
		})
	}
}
