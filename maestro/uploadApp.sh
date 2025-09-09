#!/bin/bash

response=$(curl -u "$LAMBDA_TEST_USER:$LAMBDA_TEST_API_KEY" -L -X POST "$1" -F "appFile=@"$2"" -F "name="$3"")
# for debugging in case lambdatest gives us an error in the response
echo $response

app_id=$(echo $response | jq -r ".app_id")
sed -i "" "s|^    appId:.*|    appId: lt://$app_id|g" $4

if [ $4 = "maestro/hyperExecuteMaestroAndroid_config.yaml" ]; then
  sed -i "" "s|^    appId:.*|    appId: lt://$app_id|g" maestro/hyperExecuteMaestroAndroid.yaml
else
  sed -i "" "s|^    appId:.*|    appId: lt://$app_id|g" maestro/hyperExecuteMaestroIOS.yaml
fi