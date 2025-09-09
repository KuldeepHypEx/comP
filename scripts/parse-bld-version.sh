#!/usr/bin/env bash

set -v

BASE_DIR=`pwd`; export BASE_DIR
DEST_DIR=${BASE_DIR}/internals/webpack ; export DEST_DIR
WEBPACK_BASE_FILE=${DEST_DIR}/webpack.base.babel.js ; export WEBPACK_BASE_FILE
BLD_NUMBER=$1; export BLD_NUMBER

echo "+++ BASE_DIR ---> $BASE_DIR"
echo "+++ DEST_DIR ---> $DEST_DIR"
echo "+++ WEBPACK_BASE_FILE ---> $WEBPACK_BASE_FILE"
echo "+++ BLD_NUMBER ---> $BLD_NUMBER"

cd ${DEST_DIR}
set +e
if [ -f ${DEST_DIR}/webpack.base.babel.js ]; then
    sed -e s^\BUILD_NUMBER\:\ .*\,^\BUILD_NUMBER\:\ $BLD_NUMBER\,^ \
           ${WEBPACK_BASE_FILE} > ${WEBPACK_BASE_FILE}.bkp
    mv ${WEBPACK_BASE_FILE}.bkp ${WEBPACK_BASE_FILE}
else
    echo "${DEST_DIR}/webpack.base.babel.js doesn't exist. Please check ${DEST_DIR} directory !!!"
fi
set -e

