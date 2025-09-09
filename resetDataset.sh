#!/bin/bash
get_client_id() {
  # Call UUID API
  response=$(curl -s "https://www.uuidtools.com/api/generate/v4")

  # Extract the first UUID and convert to uppercase
  client_id=$(echo "$response" | jq -r '.[0]' | tr '[:lower:]' '[:upper:]')

  # Return the value by echoing it
  echo "$client_id"
}
get_access_token() {
  configFile="maestro/configuration/config.js"

  url=$(grep "url:" "$configFile" | sed -E "s/.*url: *[\"']?([^\"',]+)[\"']?,*/\1/")
  userName=$(grep "userName:" "$configFile" | sed -E "s/.*userName: *[\"']?([^\"',]+)[\"']?,*/\1/")
  password=$(grep "password:" "$configFile" | sed -E "s/.*password: *[\"']?([^\"',]+)[\"']?,*/\1/")
  redirectUri=$(grep "redirectUri:" "$configFile" | sed -E "s/.*redirectUri: *[\"']?([^\"',]+)[\"']?,*/\1/")

  echo "URL: $url"
  echo "Username: $userName"
  echo "Password: $password"

  # Safely build the JSON payload using jq
  auth_payload=$(jq -n \
    --arg clientId "acme_stg_web" \
    --arg password "$password" \
    --arg redirectUri "$redirectUri/login" \
    --arg username "$userName" \
    --arg threatMetrixSessionId "61798cfc-4d58-4ac2-b1ea-de7eb6d6e205" \
    '{
      clientId: $clientId,
      mfaChannel: null,
      mfaCode: null,
      password: $password,
      redirectUri: $redirectUri,
      responseType: "code",
      threatMetrixRequestId: null,
      threatMetrixSessionId: $threatMetrixSessionId,
      username: $username
    }'
  )

  auth_response=$(curl -s -X POST "$url/oauth/authorize" \
    -H "Content-Type: application/json" \
    -d "$auth_payload")

  code=$(echo "$auth_response" | jq -r '.code')

  if [ "$code" = "null" ] || [ -z "$code" ]; then
    echo "Failed to retrieve authorization code"
    echo "Response: $auth_response"
    exit 1
  fi

  token_response=$(curl -s -X POST "$url/oauth/token" \
    -H "Content-Type: application/json" \
    -H "qcs-session-state: e107a52b-2e01-4cfc-8d0e-04d912e5b05a" \
    -d "$(jq -n \
      --arg clientId "acme_stg_web" \
      --arg clientSecret "3aGvcMe9@rm1S&a7" \
      --arg grantType "authorization_code" \
      --arg code "$code" \
      --arg redirectUri "$redirectUri/login" \
      '{
        clientId: $clientId,
        clientSecret: $clientSecret,
        grantType: $grantType,
        code: $code,
        redirectUri: $redirectUri
      }'
    )"
  )

  access_token=$(echo "$token_response" | jq -r '.access_token')

  if [ "$access_token" = "null" ] || [ -z "$access_token" ]; then
    echo "Failed to retrieve access token"
    echo "Response: $token_response"
    exit 1
  else
    echo "Access Token: $access_token"
  fi
}
# === GET all datasets ===
get_all_datasets() {
  response=$(curl -s -X GET "$url/datasets" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $access_token")

  datasets=$(echo "$response" | jq '.resources')
  echo "$datasets"
}

# === DELETE datasets ===
# shellcheck disable=SC2120
delete_datasets() {
  if [ -n "$1" ]; then
    dataset_id="$1"
    curl -s -X DELETE "$url/datasets/$dataset_id" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $access_token"
    echo "Deleted dataset: $dataset_id"
  else
    all_datasets=$(get_all_datasets)
    echo "$all_datasets" | jq -c '.[]' | while read -r dataset; do
      id=$(echo "$dataset" | jq -r '.id')
      curl -s -X DELETE "$url/datasets/$id" \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $access_token"
      echo "Deleted dataset: $id"
    done
  fi
}

# === CREATE dataset ===
create_dataset() {
  payload=$(jq -n --arg clientId "$client_id" '{
    clientId: $clientId,
    name: "Automation Dataset",
    zipcode: "94025",
    disableRemoteAccess: false,
    isDeleted: false
  }')

  response=$(curl -s -X POST "$url/datasets/" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $access_token" \
    -d "$payload")

  echo "Created dataset:"
  echo "$response" | jq
}

# === Sample usage ===
read -p "Are you sure you want to reset? (Y/N): " answer
if [ "$answer" = "N" ] || [ "$answer" = "n" ]; then
echo "Operation cancelled."
  exit 0
fi
client_id=$(get_client_id)
get_access_token
get_all_datasets
delete_datasets         # deletes all
if [ -z "$client_id" ]; then
  echo "!!!!!*** client_id is empty. Dataset creation aborted ***!!!!!"
  exit 1
fi
create_dataset