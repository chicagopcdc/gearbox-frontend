#!/bin/sh
#
# Little startup script launching nginx
#
set -eu

cat > /usr/share/nginx/html/runtime-config.js <<EOF
window.RUNTIME_CONFIG = {
  DEPLOY_PRODUCTION_DATA_URL: "${DEPLOY_PRODUCTION_DATA_URL:-}",
  REFRESH_PRODUCTION_DATA_URL: "${REFRESH_PRODUCTION_DATA_URL:-}",
  ENHANCED_UI: "${REACT_APP_ENHANCED_UI:-}",
  ENABLE_PHI: "${ENABLE_PHI:-}"
};
EOF

# add https://gearbox-dev-data-bucket-with-versioning.s3.amazonaws.com after connect-src in content security policy
echo "$GEARBOX_S3_BUCKET"
sed -i -e "s|connect-src|& $GEARBOX_S3_BUCKET|" /usr/share/nginx/html/index.html

/usr/sbin/nginx -g 'daemon off;'
