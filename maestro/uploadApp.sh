#!/bin/bash

# Detect platform and set sed in-place flag accordingly
if [[ "$(uname)" == "Darwin" ]]; then
  SED_FLAGS=(-i '')
else
  SED_FLAGS=(-i)
fi

response=$(curl -u "$LAMBDA_TEST_USER:$LAMBDA_TEST_API_KEY" -L -X POST "$1" -F "appFile=@"$2"" -F "name="$3"")
# for debugging in case lambdatest gives us an error in the response
echo $response

app_id=$(echo $response | jq -r ".app_id")
sed "${SED_FLAGS[@]}" "s|^    appId:.*|    appId: lt://$app_id|g" $4

if [ $4 = "maestro/hyperExecuteMaestroAndroid_config.yaml" ]; then
  sed "${SED_FLAGS[@]}" "s|^    appId:.*|    appId: lt://$app_id|g" maestro/hyperExecuteMaestroAndroid.yaml
else
  sed "${SED_FLAGS[@]}" "s|^    appId:.*|    appId: lt://$app_id|g" maestro/hyperExecuteMaestroIOS.yaml
fi
