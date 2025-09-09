output.requestClient ={
clients: [],
client: {},
getAllClients()
        {
           var response = http.get(output.config.url + "/businesses/customers"
            ,{
               headers: {
                         "Content-Type":"application/json",
                         "Authorization": "Bearer "+ output.config.access_token,
                         "qcs-dataset-id":output.config.datasets[0].id}
                         })

            var data = json(response.body)

           this.clients = data.resources
//           console.log("RETRIEVING CLIENTS: " + JSON.stringify(this.clients))
           return this.clients
       },
findClientByName(name)
{
    if (this.clients.length == 0)
    {
    // console.log(name)
    this.getAllClients()
    }
    for (var i = 0; i < this.clients.length; i++) {
    
        if (this.clients[i].businessName == name) {
        this.client = this.clients[i]

//      console.log("FOUND CLIENT" + JSON.stringify(this.category))
        return this.client
        }
    }
//           console.log("CLIENT NOT FOUND")
    return null; // Return null if no match is found

},

//phoneNumber - ZipCode are optional parameters
createClient(firstName,lastName,businessId,businessName,phoneNumber,email,privateNotes,line1,line2,city,state,zipCode)
        {
             phoneNumber = phoneNumber || ""
             email = email || ""
             privateNotes = privateNotes || ""
             line1 = line1 || ""
             line2 = line2 || ""
             city = city || ""
             state = state || ""
             zipCode = zipCode || ""
             var response = http.post(output.config.url + "/businesses/customers"
                    ,{
                        headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                        "qcs-dataset-id":output.config.datasets[0].id
                        },
                        body: JSON.stringify(
                             {
                                    "clientId": output.requestClientId.getClientId(),
                                    "firstName": firstName,
                                    "lastName": lastName,
                                    "businessId": businessId,
                                    "businessName": businessName,
                                    "phoneNumber": phoneNumber,
                                    "email": email,
                                    "privateNotes": privateNotes,
                                    "address": {
                                        "line1": line1,
                                        "line2": line2,
                                        "city": city,
                                        "state": state,
                                        "zipCode": zipCode
                                    }
                                }

                        )
                    }
                )
               var data=  json(response.body)
               this.client = data.resource
               this.clients.push(this.client)
//               console.log("CREATED NEW CLIENT: "  + JSON.stringify(this.client))
        },
updateClient(id,firstName,lastName,businessName,phoneNumber,email,privateNotes,line1,line2,city,state,zipCode,isArchived, isDeleted)
        {
         phoneNumber = phoneNumber || ""
         email = email || ""
         privateNotes = privateNotes || ""
         line1 = line1 || ""
         line2 = line2 || ""
         city = city || ""
         state = state || ""
         zipCode = zipCode || ""
         isArchived= isArchived || false
         isDeleted = isDeleted || false
         var response = http.put(output.config.url + "/businesses/customers/" +id
                ,{
                    headers: {
                    "Content-Type":"application/json",
                    "Authorization": "Bearer "+ output.config.access_token,
                    "qcs-dataset-id":output.config.datasets[0].id
                    },
                    body: JSON.stringify(
                        {
                                "id": id,
                                "status": "UPDATED",
                                "firstName": firstName,
                                "lastName": lastName,
                                "businessName": businessName,
                                "phoneNumber": phoneNumber,
                                "email": email,
                                "privateNotes": privateNotes,
                                "isDeleted":isDeleted,
                                "isArchived": isArchived,
                                "address": {
                                    "line1": line1,
                                    "line2": line2,
                                    "city": city,
                                    "state": state,
                                    "zipCode": zipCode
                                }
                        }
                    )
                }
                )
                this.client = json(response.body)
//                console.log("UPDATED CLIENT: "  + JSON.stringify(this.client))
        },
deleteClient(clientIds) // clientId is optional parameter
    {
        if(this.clients.length == 0)
        {return}
        if(clientIds === undefined)
        {

        while(this.clients.length > 0) {
           
           var response = http.delete(output.config.url + "/businesses/customers/" + this.clients[0].id
            ,{
                headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                       "qcs-dataset-id":output.config.datasets[0].id}
            })
//            console.log("DELETED CLIENT: " + this.clients[0].id);
            var data = json(response.body)
//            console.log(JSON.stringify(data))
            this.clients.shift()
            }
            this.getAllClients()
          }
          else
          {
            for(var i = 0; i < clientIds.length; i++)
                {
            var response = http.delete(output.config.url + "/businesses/customers/" + clientIds[0]
                   ,{
                      headers: {
                              "Content-Type":"application/json",
                              "Authorization": "Bearer "+ output.config.access_token,
                             "qcs-dataset-id":output.config.datasets[0].id
                              }
                   }
                   )
//                   console.log("DELETED CLIENT: " + businessId);
                    this.clients= this.clients.filter(item => item.id !== clientIds[i]);
                    var data = json(response.body)
//                    console.log("DELETED CLIENT: " + JSON.stringify(data))
                }
        }
    }
}