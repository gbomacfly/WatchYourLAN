#!/usr/bin/env bash
# Creates a Debian container with WatchYourLAN on a Proxmox VE host.
#
# Run this in the shell of the Proxmox VE host:
#   bash -c "$(wget -qO- https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/scripts/proxmox-lxc.sh)"
#
# To skip the questions, set YES=1. These variables replace the default values:
#   CTID CT_HOSTNAME STORAGE TEMPLATE_STORAGE BRIDGE VLAN IP GATEWAY DISK MEMORY CORES

set -Eeuo pipefail

readonly APT_URL=https://gbomacfly.github.io/apt
readonly TITLE="WatchYourLAN"

created=
info() { echo -e "\033[36m==>\033[0m $*"; }
die() {
  echo -e "\033[31mError:\033[0m $*" >&2
  exit 1
}

failed() {
  local line=$1
  echo -e "\033[31mError:\033[0m the script stopped in line $line, see the message above." >&2
  if [ -n "$created" ]; then
    echo "The container $CTID was kept, so you can take a look. To delete it, run:" >&2
    echo "  pct stop $CTID; pct destroy $CTID" >&2
  fi
}
trap 'failed $LINENO' ERR

[ "$(id -u)" -eq 0 ] || die "please run this script as root."
if ! command -v pct >/dev/null || ! command -v pveam >/dev/null; then
  die "this is not a Proxmox VE host. Run the script in the shell of the host, not in a container."
fi
[ "$(dpkg --print-architecture)" = amd64 ] || die "only amd64 hosts are supported."

# --- Questions ---------------------------------------------------------------------------

storages() { pvesm status --content "$1" | awk 'NR > 1 && $3 == "active" { print $1 }'; }
bridges() { find /sys/class/net -maxdepth 1 -name 'vmbr*' -printf '%f\n' | grep -E '^vmbr[0-9]+$' | sort -V || true; }

interactive() { [ -z "${YES:-}" ]; }

# choose <question> <options...>: asks only if there is more than one option
choose() {
  local question=$1 items=() option
  shift
  if [ $# -le 1 ] || ! interactive; then
    echo "${1:-}"
    return
  fi
  for option in "$@"; do items+=("$option" ""); done
  whiptail --title "$TITLE" --menu "$question" 16 60 8 "${items[@]}" 3>&1 1>&2 2>&3
}

ask() { whiptail --title "$TITLE" --inputbox "$1" 9 64 "$2" 3>&1 1>&2 2>&3; }

cancelled() {
  echo "Cancelled, nothing was changed."
  exit 0
}

CTID=${CTID:-$(pvesh get /cluster/nextid | tr -d '"')}
CT_HOSTNAME=${CT_HOSTNAME:-watchyourlan}
VLAN=${VLAN:-}
IP=${IP:-dhcp}
GATEWAY=${GATEWAY:-}
DISK=${DISK:-4}
MEMORY=${MEMORY:-512}
CORES=${CORES:-1}

mode=default
if interactive; then
  mode=$(whiptail --title "$TITLE" --menu \
    "This creates a container with WatchYourLAN.\n\nDefault: ID $CTID, $CORES core, $MEMORY MB memory, $DISK GB disk, address by DHCP" \
    16 70 2 \
    default "Use the default values" \
    advanced "Change the values" 3>&1 1>&2 2>&3) || cancelled
fi

if [ -z "${STORAGE:-}" ]; then
  mapfile -t found < <(storages rootdir)
  STORAGE=$(choose "Storage for the container:" "${found[@]}") || cancelled
fi
[ -n "$STORAGE" ] || die "there is no active storage for containers. Allow the content type \"Container\" for one under Datacenter > Storage."

if [ -z "${TEMPLATE_STORAGE:-}" ]; then
  mapfile -t found < <(storages vztmpl)
  TEMPLATE_STORAGE=${found[0]:-}
fi
[ -n "$TEMPLATE_STORAGE" ] || die "there is no active storage for templates. Allow the content type \"Container template\" for one under Datacenter > Storage."

if [ -z "${BRIDGE:-}" ]; then
  mapfile -t found < <(bridges)
  BRIDGE=$(choose "Network to scan (bridge):" "${found[@]}") || cancelled
fi
[ -n "$BRIDGE" ] || die "no network bridge found, for example vmbr0."

if [ "$mode" = advanced ]; then
  CTID=$(ask "Container ID:" "$CTID") || cancelled
  CT_HOSTNAME=$(ask "Host name:" "$CT_HOSTNAME") || cancelled
  CORES=$(ask "CPU cores:" "$CORES") || cancelled
  MEMORY=$(ask "Memory in MB:" "$MEMORY") || cancelled
  DISK=$(ask "Disk in GB:" "$DISK") || cancelled
  VLAN=$(ask "VLAN tag (empty for none):" "$VLAN") || cancelled
  IP=$(ask "IPv4 address, \"dhcp\" or for example 192.168.1.50/24:" "$IP") || cancelled
  if [ "$IP" != dhcp ]; then
    GATEWAY=$(ask "Gateway, for example 192.168.1.1:" "$GATEWAY") || cancelled
  fi
fi

for value in "$CTID" "$CORES" "$MEMORY" "$DISK"; do
  [[ $value =~ ^[1-9][0-9]*$ ]] || die "\"$value\" is not a valid number."
done
[[ $CT_HOSTNAME =~ ^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?$ ]] || die "\"$CT_HOSTNAME\" is not a valid host name."
[[ -z $VLAN || $VLAN =~ ^[1-9][0-9]*$ ]] || die "\"$VLAN\" is not a valid VLAN tag."
if [ "$IP" != dhcp ]; then
  [[ $IP =~ ^[0-9]+(\.[0-9]+){3}/[0-9]+$ ]] || die "\"$IP\" is not a valid address. It needs the prefix length, for example 192.168.1.50/24."
  [[ $GATEWAY =~ ^[0-9]+(\.[0-9]+){3}$ ]] || die "\"$GATEWAY\" is not a valid gateway."
fi
if pct status "$CTID" >/dev/null 2>&1 || { command -v qm >/dev/null && qm status "$CTID" >/dev/null 2>&1; }; then
  die "the ID $CTID is already in use."
fi

# --- Container ---------------------------------------------------------------------------

# Debian 13 needs Proxmox VE 9
debian=12
pve=$(pveversion | sed -n 's|^pve-manager/\([0-9]*\).*|\1|p')
[ "${pve:-0}" -ge 9 ] && debian=13

info "Downloading the Debian $debian template"
pveam update >/dev/null || true # the existing list may still be good enough
template=$(pveam available --section system | awk '{ print $2 }' | grep "^debian-$debian-standard_.*amd64" | sort -V | tail -n 1) || true
[ -n "$template" ] || die "no Debian $debian template found."
pveam download "$TEMPLATE_STORAGE" "$template" >/dev/null

net="name=eth0,bridge=$BRIDGE,ip=$IP"
[ -z "$GATEWAY" ] || net+=",gw=$GATEWAY"
[ -z "$VLAN" ] || net+=",tag=$VLAN"

info "Creating container $CTID ($CT_HOSTNAME) on $STORAGE"
pct create "$CTID" "$TEMPLATE_STORAGE:vztmpl/$template" \
  --hostname "$CT_HOSTNAME" \
  --ostype debian \
  --unprivileged 1 \
  --features nesting=1 \
  --cores "$CORES" \
  --memory "$MEMORY" \
  --swap 256 \
  --rootfs "$STORAGE:$DISK" \
  --net0 "$net" \
  --onboot 1 \
  --tags network \
  --description "WatchYourLAN, network scanner. https://github.com/gbomacfly/WatchYourLAN" >/dev/null
created=1
pct start "$CTID"

in_ct() { pct exec "$CTID" -- env LC_ALL=C.UTF-8 DEBIAN_FRONTEND=noninteractive bash -c "$1"; }

info "Waiting for the network"
online=
for _ in $(seq 30); do
  if in_ct "getent hosts deb.debian.org" >/dev/null 2>&1; then
    online=1
    break
  fi
  sleep 2
done
if [ -z "$online" ]; then
  echo "To delete the container, run: pct stop $CTID; pct destroy $CTID" >&2
  die "the container $CTID has no internet access. Check the bridge, the VLAN and the address."
fi

# --- WatchYourLAN ------------------------------------------------------------------------

info "Installing WatchYourLAN, this can take a few minutes"
in_ct "set -e
  apt-get update -q
  apt-get upgrade -yq
  apt-get install -yq --no-install-recommends ca-certificates curl gawk
  mkdir -p /etc/apt/keyrings
  curl -fsSL $APT_URL/gbomacfly.asc -o /etc/apt/keyrings/gbomacfly.asc
  curl -fsSL $APT_URL/gbomacfly.sources -o /etc/apt/sources.list.d/gbomacfly.sources
  apt-get update -q
  apt-get install -yq watchyourlan
  systemctl enable -q --now watchyourlan" >/dev/null

# "update" as a single command, as known from the Proxmox VE Helper-Scripts. It is in /usr/bin,
# because pct exec does not search /usr/local/bin.
in_ct "cat >/usr/bin/update <<'EOF'
#!/bin/sh
# Updates WatchYourLAN and the Debian system of this container
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get upgrade -y
dpkg-query -W -f 'WatchYourLAN \${Version}\n' watchyourlan
EOF
chmod 755 /usr/bin/update"

info "Starting the first scan"
# The service first downloads the vendor database, so it may take a moment to answer
in_ct "for i in \$(seq 45); do
    curl -fsS -o /dev/null -d '{\"Ifaces\": \"eth0\"}' http://localhost:8840/api/ifaces 2>/dev/null && exit 0
    sleep 2
  done
  exit 1" || die "WatchYourLAN does not answer. Look at the log: pct exec $CTID -- journalctl -u watchyourlan -n 30"

devices=0
for _ in $(seq 15); do
  sleep 2
  devices=$(in_ct "curl -fsS http://localhost:8840/api/all" | grep -c '"Mac"') || true
  [ "$devices" -eq 0 ] || break
done

address=$(in_ct "hostname -I" | awk '{ print $1 }')

echo
if [ "$devices" -gt 0 ]; then
  info "Done. The first scan has already found devices."
else
  info "WatchYourLAN is installed, but has not found any devices yet."
  echo "    If that does not change, look at the log: pct exec $CTID -- journalctl -u watchyourlan -n 30"
fi
cat <<EOF

  Web GUI:  http://$address:8840
  Console:  pct enter $CTID
  Update:   pct exec $CTID -- update

The web GUI has no login, so do not make port 8840 reachable from the internet.
EOF
