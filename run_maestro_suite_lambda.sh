#!/bin/bash

# Detect platform and set sed in-place flag accordingly
if [[ "$(uname)" == "Darwin" ]]; then
  SED_FLAGS=(-i '')
else
  SED_FLAGS=(-i)
fi

export MAESTRO_USERNAME=""
export MAESTRO_PASSWORD=""
# Checking if testFile exists
batReloginFile="maestro/tests/pages/utilities/relogin.yml"

# shellcheck disable=SC2188
> "$batReloginFile"

keychain=""
subString="tests"

echo "Android or IOS? A/I: "
read applicationID

if [ "$applicationID" =  "A" ] || [ "$applicationID" = "a" ]; then
  applicationID='com.quicken.acme'
elif [ "$applicationID" =  "I" ] || [ "$applicationID" = "i" ]; then
  applicationID='com.quicken.Acme'
  keychain='clearKeychain: true'
else
  echo "No android/iOS provided($applicationID). Aborting."
  exit 1
fi


echo "Basic user authentication? Y/N: "
read userAuthentication
jsFile="maestro/tests/pages/signIn/elements.js"
if [ "$userAuthentication" = "Y" ] || [ "$userAuthentication" = "y" ]; then
     userAuthentication="- runFlow: '../signIn/authenticate.yml'"
     MAESTRO_USERNAME=$(sed -n "s/^.*email: '\([^']*\)'.*/\1/p" "$jsFile")
     MAESTRO_PASSWORD=$(sed -n "s/^.*password: '\([^']*\)'.*/\1/p" "$jsFile")
   else
     userAuthentication="- runFlow: '../signIn/qbpAuthenticate.yml'"
     MAESTRO_USERNAME=$(sed -n "s/^.*qbpEmail: '\([^']*\)'.*/\1/p" "$jsFile")
     MAESTRO_PASSWORD=$(sed -n "s/^.*qbpPassword: '\([^']*\)'.*/\1/p" "$jsFile")
fi

configFile="maestro/configuration/config.js"

 sed -E "${SED_FLAGS[@]}" \
   's|userName:[[:space:]]*"[^"]*"|userName: "'"$MAESTRO_USERNAME"'"|g' \
   "$configFile"

 sed -E "${SED_FLAGS[@]}" \
   's|password:[[:space:]]*"[^"]*"|password: "'"$MAESTRO_PASSWORD"'"|g' \
   "$configFile"

echo "Provide test file or directory path: "
read testFolder

if [[ "$testFolder" != *"$subString"* ]]; then
  echo "testFolder does not contain \"tests\". Aborting."
  exit 1
fi

echo "Provide list of (pipe-separated: qbp|nightly|bat) tags: "
read tags

#read -p "Provide LAMBDA USER: " LAMBDA_TEST_USER
#read -p "Provide USER KEY " LAMBDA_TEST_API_KEY
# updating .yml files
touch $batReloginFile
echo -e "appId: $applicationID
env:
  APP_ID: $applicationID
---
- runFlow: '../loadPages.yml'
- runFlow:
    when:
      notVisible:
        id: profileDrawerButton
    commands:
     - launchApp:
        clearState: true
        $keychain
     - runFlow: '../loadPages.yml'
     ${userAuthentication}" >>$batReloginFile

if [ "$applicationID" = "com.quicken.acme" ]; then
  config="maestro/hyperExecuteMaestroAndroid_config.yaml"
else
  config="maestro/hyperExecuteMaestroIOS_config.yaml"
fi
sed "${SED_FLAGS[@]}" 's|^  command:.*|  command: grep -rlw --include="*.yml" -E "'"$tags"'" '"$testFolder"'|' "$config"

./hyperexecute --user $LAMBDA_TEST_USER --key $LAMBDA_TEST_API_KEY --config $config -v | tee hyperexecute_output.txt # --no-track
