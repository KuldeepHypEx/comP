output.requestClientId = {
    getClientId()
    {
            var response = http.get("https://www.uuidtools.com/api/generate/v4")

            var data = json(response.body)
            output.config.clientId = data[0].toUpperCase()
//            console.log("CLIENT ID: " +output.config.clientId)
            return data[0].toUpperCase()
    }
}