output.requestDataset={
     getAllDataset()
    {

       var response = http.get(output.config.url + "/datasets"
        ,{
           headers: {
               "Content-Type":"application/json",
               "Authorization": "Bearer " + output.config.access_token}
        })

        var data = json(response.body)

       output.config.datasets = data.resources
//       console.log("RETRIEVING DATASETS: " + JSON.stringify(output.config.datasets))
       return output.config.datasets
    },
    deleteDatasets(datasetId) // datasetId is optional parameter
    {
        if (datasetId === undefined)
        {
        for(var i = 0; i < output.config.datasets.length; i++) {
           var obj = output.config.datasets[i]
           var response = http.delete(output.config.url + "/datasets/" + obj.id
            ,{
                headers: {
                       "Content-Type":"application/json",
                       "Authorization": "Bearer "+ output.config.access_token}
            }
            )
//            console.log("DELETED DATASET: " + obj.id);
            }
          }
          else
          {
            var response = http.delete(output.config.url + "/datasets/" + datasetId
                   ,{
                       headers: {
                              "Content-Type":"application/json",
                              "Authorization": "Bearer "+ output.config.access_token}
                   }
                   )
//                   console.log("DELETED DATASET: " + datasetId);
          }
    },
    createDataset()
    {
            var response = http.post(output.config.url + "/datasets/"
            ,{
                headers: {
                "Content-Type":"application/json",
                "Authorization": "Bearer "+ output.config.access_token
                },
                body: JSON.stringify(
                     {
                     "clientId":output.requestClientId.getClientId(),
                     "name": "Automation Dataset",
                     "zipcode": "94025",
                     "disableRemoteAccess": false,
                     "isDeleted": false}
                )
            }
            )
            var data = json(response.body)
//            console.log("CREATED NEW DATASET: "  + JSON.stringify(data))
    }

}