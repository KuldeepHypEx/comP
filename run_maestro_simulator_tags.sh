#!/bin/bash

# Maestro will automatically read environment variables from the shell prefixed by MAESTRO_ and make them
# available in your Flows, assuming the environment variable is not manually defined in the Flow or passed as an env parameter.
# If you define the variable MAESTRO_FOO as above, you can simply refer to it in your Flows
# when running maestro test or maestro cloud like a normal environment variable:
#- tapOn: ${MAESTRO_FOO}
export MAESTRO_USERNAME=""
export MAESTRO_PASSWORD=""

# Checking if testFile exists
reloginFile="maestro/tests/pages/utilities/relogin.yml"

> "$reloginFile"

keychain=""
subString="tests"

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

jsFile="maestro/tests/pages/signIn/elements.js" #Login Credentials

if [ "$userAuthentication" = "Y" ] || [ "$userAuthentication" = "y" ]; then

     MAESTRO_USERNAME=$(sed -n "s/^.*email: '\([^']*\)'.*/\1/p" "$jsFile")
     MAESTRO_PASSWORD=$(sed -n "s/^.*password: '\([^']*\)'.*/\1/p" "$jsFile")

     userAuthentication="- runFlow: '../signIn/authenticate.yml'"
   else
     MAESTRO_USERNAME=$(sed -n "s/^.*qbpEmail: '\([^']*\)'.*/\1/p" "$jsFile")
     MAESTRO_PASSWORD=$(sed -n "s/^.*qbpPassword: '\([^']*\)'.*/\1/p" "$jsFile")

     userAuthentication="- runFlow: '../signIn/qbpAuthenticate.yml'"
fi

configFile="maestro/configuration/config.js"

sed -E -i '' \
   's|userName:[[:space:]]*"[^"]*"|userName: "'"$MAESTRO_USERNAME"'"|g' \
   "$configFile"

sed -E -i '' \
   's|password:[[:space:]]*"[^"]*"|password: "'"$MAESTRO_PASSWORD"'"|g' \
   "$configFile"

read -p "Provide test file or directory path: " testFolder

if [[ "$testFolder" != *"$subString"* ]]; then
  exit 1
fi

read -p "Provide list of (comma-separated) tags: " tags

# updating .yml files
touch $reloginFile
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
     ${userAuthentication}" >>$reloginFile

directories=()
while IFS= read -r -d '' dir; do
    directories+=("$dir")
done < <(find "$testFolder" -type d -print0)

# Execute the Maestro test command
for dir in "${directories[@]}"; do
  echo "INSIDE DIRECTORY: $dir"
  if ls "$dir"/*.yml &>/dev/null; then
     maestro test  --include-tags="$tags" "$dir"
  else
      echo "No .yml files found in '$dir'."
  fi
done