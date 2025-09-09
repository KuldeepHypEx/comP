output.requestAccessToken ={
    getAccessToken()
    {
        var response = http.post(output.config.url + "/oauth/authorize"
        , {
            headers: {
            "Content-Type":"application/json"
            },
            body: JSON.stringify(
                {
                "clientId":"acme_stg_web",
                "mfaChannel":null,
                "mfaCode":null,
                "password": output.config.password,
                "redirectUri":output.config.redirectUri + "/login",
                "responseType":"code",
                "threatMetrixRequestId":null,
                "threatMetrixSessionId":"61798cfc-4d58-4ac2-b1ea-de7eb6d6e205",
                "username": output.config.userName
                }
            )
        });
        var data = json(response.body);

//       console.log("RETRIEVING CODE: " + JSON.stringify(data))
        response = http.post(output.config.url + "/oauth/token"
        ,{
            headers: {
            "Content-Type":"application/json",
            "qcs-session-state":"e107a52b-2e01-4cfc-8d0e-04d912e5b05a"
            },
            body: JSON.stringify(
                 {"clientId":"acme_stg_web",
                 "clientSecret":"3aGvcMe9@rm1S&a7",
                 "grantType":"authorization_code",
                 "code":data.code,
                 "redirectUri":output.config.redirectUri + "/login"}
            )
        }
        )
        data = json(response.body)
//        console.log("RETRIEVING ACCESS TOKEN: " + JSON.stringify(data))
        output.config.access_token = data.access_token
        return output.config.access_token
    }
 }