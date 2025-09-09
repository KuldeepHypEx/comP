#!/bin/bash

# Maestro will automatically read environment variables from the shell prefixed by MAESTRO_ and make them
# available in your Flows, assuming the environment variable is not manually defined in the Flow or passed as an env parameter.
# If you define the variable MAESTRO_FOO as above, you can simply refer to it in your Flows
# when running maestro test or maestro cloud like a normal environment variable:
#- tapOn: ${MAESTRO_FOO}
export MAESTRO_USERNAME=""
export MAESTRO_PASSWORD=""

# Checking if testFile exists
batConfigFile="maestro/android_single_test.yml"
if [ -f $batConfigFile ]; then
   rm $batConfigFile
fi


modified_paths=""
userAuthentication=""
clearState="clearState: true"
keychain=""
launch="- launchApp:"
subString="tests"
evalScript=""
createDataset=""
loginCredentials=""


read -p "Android or IOS? A/I: " applicationID

if [ "$applicationID" =  "A" ] || [ "$applicationID" = "a" ]; then
  applicationID='com.quicken.acme'
elif [ "$applicationID" =  "I" ] || [ "$applicationID" = "i" ]; then
  applicationID='com.quicken.Acme'
  keychain='clearKeychain: true'
else
  exit 1
fi

read -p "Provide test file or directory path: " testFile

if [[ "$testFile" != *"$subString"* ]]; then
  exit 1
fi

# shellcheck disable=SC1035
if echo "$testFile" | grep -qE "\.yml$"; then # CHECKING IF $testFile is a file or directory
   # Initializing filepath for the $testFile, Must start with tests
   index=$(echo "$testFile" | grep -b -o "$subString" | sed -e 's/:.*//')

   if [ "$index" -gt 0 ]; then

     testFile="${testFile:$index}"
   fi
   modified_paths="- runFlow: '${testFile}'"

elif [ -d "$testFile" ]; then
   # shellcheck disable=SC2207
   file_paths=($(find "$testFile" -type f -name "*.yml"))
   echo "DIR"

   # Print all file paths stored in the array
   for file in "${file_paths[@]}"; do
      # shellcheck disable=SC2001
      modified_path=$(echo "$file" | sed 's|^.*\(tests.*\)|\1|')
      modified_paths+="- runFlow: '$modified_path'"$'\n'

   done
fi

read -p "Do you want to log in? Y/N: " login

if [ "$login" = "Y" ] || [ "$login" = "y" ]; then

  batPreloginFile="maestro/tests/pages/utilities/relogin.yml"
  # shellcheck disable=SC2188
  > "$batPreloginFile"

   read -p "Basic user authentication? Y/N: " userAuthentication

   jsFile="maestro/tests/pages/signIn/elements.js" #Login Credentials

   if [ "$userAuthentication" = "Y" ] || [ "$userAuthentication" = "y" ]; then

         MAESTRO_USERNAME=$(sed -n "s/^.*email: '\([^']*\)'.*/\1/p" "$jsFile")
         MAESTRO_PASSWORD=$(sed -n "s/^.*password: '\([^']*\)'.*/\1/p" "$jsFile")
         userAuthentication="- runFlow: 'tests/pages/signIn/authenticate.yml'"
         loginCredentials="- runFlow: '../signIn/authenticate.yml'"$'\n'

   elif [ "$userAuthentication" = "N" ] || [  "$userAuthentication" = "n" ]; then

         MAESTRO_USERNAME=$(sed -n "s/^.*qbpEmail: '\([^']*\)'.*/\1/p" "$jsFile")
         MAESTRO_PASSWORD=$(sed -n "s/^.*qbpPassword: '\([^']*\)'.*/\1/p" "$jsFile")
         userAuthentication="- runFlow: 'tests/pages/signIn/qbpAuthenticate.yml'"
         loginCredentials="- runFlow: '../signIn/qbpauthenticate.yml'"$'\n'

   else
     exit 1
   fi
  configFile="maestro/configuration/config.js"

 sed -E -i '' \
   's|userName:[[:space:]]*"[^"]*"|userName: "'"$MAESTRO_USERNAME"'"|g' \
   "$configFile"

 sed -E -i '' \
   's|password:[[:space:]]*"[^"]*"|password: "'"$MAESTRO_PASSWORD"'"|g' \
   "$configFile"

  # shellcheck disable=SC2016
  evalScript='- evalScript: ${output.config.userName = MAESTRO_USERNAME}\n- evalScript: ${output.config.password = MAESTRO_PASSWORD}'

  #Initializing output.config.UserName and output.config.password. Use if for api authentication
#  read -p "Reset Testing Environment? Y/N: " reset

#  if [ "$reset" = "Y" ] || [ "$reset" = "y" ]; then
#
#       read -p "Do you want to Create new Dataset or Delete current? C/D: " create
#
#       if [ "$create" = "C" ] || [ "$create" = "c" ]; then
#         createDataset="- runScript: 'tests/scripts/createDatasetScript.js'"
#       elif [ "$create" = "D" ] || [ "$create" = "d" ]; then
#         createDataset="- runScript: 'tests/scripts/resetDatasetScript.js'"
#       else
#         exit 1
#       fi
#  elif [ "$reset" != "N" ] && [ "$reset" != "n" ]; then
#    exit 1
#  fi

elif [ "$login" = "N" ] || [ "$login" = "n" ]; then
    keychain=""
    clearState=""
    launch=""
else
  exit 1
fi

# Creating new .yml testFile and writing to this testFile
if [ "$login" = "Y" ] || [ "$login" = "y" ]; then
  touch $batPreloginFile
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
     ${loginCredentials}" >>$batPreloginFile
fi

touch $batConfigFile
echo -e "appId: $applicationID
env:
  APP_ID: $applicationID
---
$launch
    $clearState
    $keychain
- runFlow: 'tests/pages/loadPages.yml'
$evalScript
$createDataset
${userAuthentication}
${modified_paths}" >>$batConfigFile

# Execute the Maestro test command
maestro test $batConfigFile
# Deleting a testFile
#rm $batConfigFile
