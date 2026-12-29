#!/bin/sh
# Builds a signed APT repository from the .deb files of a release.
# Usage: apt-repo.sh <folder with .deb files> <output folder>
# The first secret key in the GnuPG keyring signs it. Needs apt-utils, dpkg and gnupg.

set -eu

debs=$1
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
  gzip -9nk "$dir/Packages"

  # Lets apt fetch index files by their hash, so a cached old file can't cause errors
  mkdir -p "$dir/by-hash/SHA256" "$dir/by-hash/SHA512"
  for file in "$dir/Packages" "$dir/Packages.gz"; do
    cp "$file" "$dir/by-hash/SHA256/$(sha256sum "$file" | cut -d ' ' -f 1)"
    cp "$file" "$dir/by-hash/SHA512/$(sha512sum "$file" | cut -d ' ' -f 1)"
  done
done

release=$(mktemp)
apt-ftparchive \
  -o APT::FTPArchive::Release::Origin=WatchYourLAN \
  -o APT::FTPArchive::Release::Label=WatchYourLAN \
  -o APT::FTPArchive::Release::Suite=stable \
  -o APT::FTPArchive::Release::Codename=stable \
  -o APT::FTPArchive::Release::Components=main \
  -o APT::FTPArchive::Release::Architectures="$(echo $archs)" \
  -o APT::FTPArchive::Release::Acquire-By-Hash=yes \
  release "$dist" > "$release"
mv "$release" "$dist/Release"
chmod 644 "$dist/Release"

gpg --batch --yes --armor --detach-sign --output "$dist/Release.gpg" "$dist/Release"
gpg --batch --yes --clearsign --output "$dist/InRelease" "$dist/Release"
gpg --batch --yes --export --output watchyourlan.gpg

echo "Built for:" $archs
