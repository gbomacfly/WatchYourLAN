#!/bin/sh
# Builds a signed APT repository from the .deb files of a release.
# Usage: apt-repo.sh <folder with .deb files> <output folder>
# The first secret key in the GnuPG keyring signs it.
# Needs apt-utils, dpkg, gnupg, python3 and python3-yaml.

set -eu

debs=$1
scripts=$(cd "$(dirname "$0")" && pwd)
out=$2
pool=pool/main/w/watchyourlan
dist=dists/stable

mkdir -p "$out/$pool" "$out/$dist"
archs=
for deb in "$debs"/*.deb; do
  case $deb in
    # Debian has one name, armhf, for both v6 and v7. v6 runs on all of these devices.
    *armv7*) continue ;;
  esac
  # apt-ftparchive finds the packages by the Debian architecture in the file name
  arch=$(dpkg-deb -f "$deb" Architecture)
  file=$out/$pool/watchyourlan_$(dpkg-deb -f "$deb" Version)_$arch.deb
  if [ -e "$file" ]; then
    echo "More than one package for $arch" >&2
    exit 1
  fi
  cp "$deb" "$file"
  archs="$archs $arch"
done

cd "$out"

for arch in $archs; do
  dir=$dist/main/binary-$arch
  mkdir -p "$dir"
  apt-ftparchive --arch "$arch" packages "$pool" > "$dir/Packages"
  if ! grep -q "^Package:" "$dir/Packages"; then
    echo "No package found for $arch" >&2
    exit 1
  fi
done

# Catalog with description, icon and screenshots, so software centers such as KDE Discover
# and GNOME Software list the package before it is installed
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
set -- "$pool"/*.deb
dpkg-deb -x "$1" "$tmp/package"
dep11=$dist/main/dep11
mkdir -p "$dep11"
python3 "$scripts/appstream-catalog.py" "$tmp"/package/usr/share/metainfo/*.metainfo.xml "$tmp/catalog.yml"
for arch in $archs; do
  cp "$tmp/catalog.yml" "$dep11/Components-$arch.yml"
done
for size in 48x48 64x64 128x128; do
  mkdir "$tmp/$size"
  cp "$scripts/icons/$size.png" "$tmp/$size/watchyourlan_watchyourlan.png"
  tar --owner=0 --group=0 --numeric-owner --mode=u=rw,go=r -C "$tmp/$size" \
    -cf "$dep11/icons-$size.tar" watchyourlan_watchyourlan.png
done

# Compress the index files. With the copies by hash, a cached old file can't cause errors.
for file in "$dist"/main/binary-*/Packages "$dep11"/*.yml "$dep11"/*.tar; do
  gzip -9nk "$file"
  dir=$(dirname "$file")/by-hash
  mkdir -p "$dir/SHA256" "$dir/SHA512"
  for f in "$file" "$file.gz"; do
    cp "$f" "$dir/SHA256/$(sha256sum "$f" | cut -d ' ' -f 1)"
    cp "$f" "$dir/SHA512/$(sha512sum "$f" | cut -d ' ' -f 1)"
  done
done

apt-ftparchive \
  -o APT::FTPArchive::Release::Origin=WatchYourLAN \
  -o APT::FTPArchive::Release::Label=WatchYourLAN \
  -o APT::FTPArchive::Release::Suite=stable \
  -o APT::FTPArchive::Release::Codename=stable \
  -o APT::FTPArchive::Release::Components=main \
  -o APT::FTPArchive::Release::Architectures="$(echo $archs)" \
  -o APT::FTPArchive::Release::Acquire-By-Hash=yes \
  release "$dist" > "$tmp/Release"
cp "$tmp/Release" "$dist/Release"

gpg --batch --yes --armor --detach-sign --output "$dist/Release.gpg" "$dist/Release"
gpg --batch --yes --clearsign --output "$dist/InRelease" "$dist/Release"
gpg --batch --yes --export --output watchyourlan.gpg

echo "Built for:" $archs
