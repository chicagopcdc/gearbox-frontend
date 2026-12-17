#!/bin/sh
#
# Little startup script launching nginx
#
set -eu

# Escape backslashes and double quotes so the value is a valid JS string
# (the access code is a regular expression and may contain both).
js_escape() {
  printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g'
}
ACCESS_CODE_JS="$(js_escape "${REACT_APP_ACCESS_CODE:-}")"

cat > /usr/share/nginx/html/runtime-config.js <<EOF
window.RUNTIME_CONFIG = {
  DEPLOY_PRODUCTION_DATA_URL: "${DEPLOY_PRODUCTION_DATA_URL:-}",
  REFRESH_PRODUCTION_DATA_URL: "${REFRESH_PRODUCTION_DATA_URL:-}",
  ENHANCED_UI: "${REACT_APP_ENHANCED_UI:-}",
  ENABLE_PHI: "${ENABLE_PHI:-}",
  ENABLE_ADMIN_TOOLS: "${ENABLE_ADMIN_TOOLS:-}",
  GA_TRACKING_ID: "${REACT_APP_GA_TRACKING_ID:-}",
  ACCESS_CODE: "$ACCESS_CODE_JS"
};
EOF

# add https://gearbox-dev-data-bucket-with-versioning.s3.amazonaws.com after connect-src in content security policy
echo "$GEARBOX_S3_BUCKET"
sed -i -e "s|connect-src|& $GEARBOX_S3_BUCKET|" /usr/share/nginx/html/index.html

/usr/sbin/nginx -g 'daemon off;'
