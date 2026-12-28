package oui

import (
	"os"
	"path/filepath"
	"testing"
)

func TestIsMountPoint(t *testing.T) {
	const (
		root = "1504 1420 0:311 / / rw,relatime - overlay overlay rw\n"
		file = "1520 1504 8:1 /srv/wyl/oui/ieee-oui.txt /usr/share/arp-scan/ieee-oui.txt ro,relatime - ext4 /dev/sda1 rw\n"
		data = "1521 1504 8:1 /srv/wyl/data /data/WatchYourLAN rw,relatime - ext4 /dev/sda1 rw\n"
	)

	cases := []struct {
		name      string
		mountInfo string
		want      bool
	}{
		{"file mounted", root + data + file, true},
		{"only other mounts", root + data, false},
		{"empty", "", false},
		{"path only as mount source", "1 2 8:1 /usr/share/arp-scan/ieee-oui.txt /elsewhere rw - ext4 /dev/sda1 rw\n", false},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := isMountPoint(c.mountInfo, targetPath); got != c.want {
				t.Errorf("isMountPoint() = %v, want %v", got, c.want)
			}
		})
	}
}

func TestCopyFileCleansUpOnError(t *testing.T) {
	dir := t.TempDir()
	src := filepath.Join(dir, "src")
	dst := filepath.Join(dir, "dst")

	if err := os.WriteFile(src, []byte("x"), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(dst, 0o755); err != nil { // a directory can't be replaced by a file
		t.Fatal(err)
	}

	if err := copyFile(src, dst); err == nil {
		t.Fatal("copyFile() succeeded, want an error")
	}
	if _, err := os.Stat(dst + ".tmp"); !os.IsNotExist(err) {
		t.Errorf("temporary file was left behind: %v", err)
	}
}
