---
title: FAQ
---

## MAC vendor names are outdated or missing (`(Unknown: ...)`)

This fork downloads Wireshark's `manuf` vendor database automatically on startup, converts it into the format arp-scan expects (`ieee-oui.txt`), and refreshes it once a week - no manual steps needed. Wireshark's database is used instead of arp-scan's own upstream copy because it tends to carry fuller vendor long names (e.g. AVM/FritzBox devices show up as "FRITZ! Technology GmbH" instead of an unrecognized/blank entry). Check the container log for a line like:

```
INFO Updating arp-scan MAC vendor database url=https://www.wireshark.org/download/automated/data/manuf
INFO OUI vendor database updated path=/usr/share/arp-scan/ieee-oui.txt lines=59279
```

If it's missing, the container likely has no outbound internet access - the last vendor database it had (baked into the image, or a previously downloaded one) keeps being used, nothing breaks.

To pin your own file instead (e.g. fully offline setups), see the commented-out volume mount in [docker-compose.yml](https://github.com/gbomacfly/WatchYourLAN/blob/main/docker-compose.yml). WatchYourLAN then uses exactly that file and does not update it. The log says `Using the mounted MAC vendor database, automatic updates are off`. To get automatic updates again, remove the volume.

Once a fresher database is in place, updated vendor names show up on the **next scan** for both new and already-known hosts - you no longer need to delete a host to see its Hardware field refresh (that used to be required upstream, see below).

## What does "Random or virtual address" mean?

The device made up its MAC address itself, so the address doesn't tell the vendor. Phones do this to protect your privacy, virtual machines, containers and some repeaters do it as well. Give such devices a name, or set your own vendor name as described below.

FRITZ! repeaters derive such addresses from their real one. WatchYourLAN recognizes this and shows **FRITZ! (probably)**. In rare cases, about one in a thousand, a random address of another device looks the same.

The API, the database and notifications contain the original text, `(Unknown: locally administered)`.

## Allow custom MAC vendor overrides
Issues [#169](https://github.com/aceberg/WatchYourLAN/issues/169), [#185](https://github.com/aceberg/WatchYourLAN/issues/185)

Since `2.12.0` you can give MAC prefixes your own vendor names under **Configuration > Scan settings > Custom MAC vendors**, one per line:

```
BC:24:11=Proxmox VM
02:42=Docker
AA:BB:CC:DD:EE:FF=ESP32 in the garage
```

- A prefix is 2 to 12 hex digits, with or without `:`, `-` or `.`, in upper or lower case. If several match, the longest one wins.
- Your names replace the detected vendor of all matching hosts on the next scan, including hosts that are offline. Existing history entries keep their old name.
- If you remove an entry, a host gets its detected vendor back the next time it is seen online.
- Invalid entries are skipped, with a warning in the log. Lines starting with `#` are ignored.

You can also set this as `mac_vendors` in `config_v2.yaml` or as the `MAC_VENDORS` environment variable, with entries separated by `;`. If the environment variable is set, it replaces changes made in the GUI after a restart.

### Using arp-scan's own file instead

WatchYourLAN is using `arp-scan`, so most of its options are available to WYL users.

1. Prepare a [mac-vendor.txt](https://manpages.debian.org/testing/arp-scan/mac-vendor.5.en.html) file with additional MACs and put it in a mounted WYL directory.
2. If you are using `IFACES` variable to define interfaces, add path to mac-vendor.txt to `ARP_ARGS`

   ```yaml
   arp_args: --macfile=/data/WatchYourLAN/mac-vendor.txt
   ```

3. For interfaces defined in `ARP_STRS` add the same directly in the beginning of `ARP_STRS` string

   ```yaml
   arp_strs:
       - --macfile=/data/WatchYourLAN/mac-vendor.txt -gNx 10.144.0.1/24 -I eth0
   ```

4. Updated vendor names show up on the next scan in this fork (see above) - you don't need to delete the host and wait, unlike in upstream.
