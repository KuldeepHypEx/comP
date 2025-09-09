#!/bin/bash
export MAESTRO_USERNAME=""
export MAESTRO_PASSWORD=""
# Checking if testFile exists
batReloginFile="maestro/tests/pages/utilities/relogin.yml"

# shellcheck disable=SC2188
> "$batReloginFile"

keychain=""
testFolder="maestro/tests"

read -p "Android or IOS? A/I: " applicationID

if [ "$applicationID" =  "A" ] || [ "$applicationID" = "a" ]; then
  applicationID='com.quicken.acme'
elif [ "$applicationID" =  "I" ] || [ "$applicationID" = "i" ]; then
  applicationID='com.quicken.Acme'
  keychain='clearKeychain: true'
else
  exit 1
fi


read -p "Basic user authentication? Y/N: " userAuthentication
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

 sed -E -i '' \
   's|userName:[[:space:]]*"[^"]*"|userName: "'"$MAESTRO_USERNAME"'"|g' \
   "$configFile"

 sed -E -i '' \
   's|password:[[:space:]]*"[^"]*"|password: "'"$MAESTRO_PASSWORD"'"|g' \
   "$configFile"


read -p "Provide list of (pipe-separated: qbp|nightly|bat) tags: " tags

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
sed -i '' 's|^  command:.*|  command: grep -rlw --include="*.yml" -E "'"$tags"'" '"$testFolder"'|' "$config"



./hyperexecute --user bronislav.novak --key HIpVUl7fForXOy9bbTXr6nu7oEkg3qdAIqR2YD8UxFfVUHUDBu --config $config -v | tee hyperexecute_output.txt # --no-track