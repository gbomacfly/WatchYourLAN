PKG_NAME=WatchYourLAN
USR_NAME=gbomacfly

build:
	npm run build && \
	rm ../backend/internal/web/public/assets/* && \
	cp -r dist/assets ../backend/internal/web/public

all: build
