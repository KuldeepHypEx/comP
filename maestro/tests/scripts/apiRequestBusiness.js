output.requestBusiness ={
    businesses:[],
    business: {},
    getAllBusinesses()
        {

           var response = http.get(output.config.url + "/businesses"
            ,{
               headers: {
                         "Content-Type":"application/json",
                         "Authorization": "Bearer "+ output.config.access_token,
                         "qcs-dataset-id":output.config.datasets[0].id}
                         })

            var data = json(response.body)

           this.businesses = data.resources
//           console.log("RETRIEVING BUSINESSES: " + JSON.stringify(this.businesses))
           return this.businesses
       },
    getBusinessByName(name)
    {
        if (this.businesses.length == 0)
            {
            // console.log(name)
             this.getAllBusinesses()
            }
            for (var i = 0; i < this.businesses.length; i++) {
              //  console.log(this.categories[i].name )
                if (this.businesses[i].name == name) {
                  this.business = this.businesses[i]
   
   //               console.log("FOUND BUSINESS" + JSON.stringify(this.business))
                  return this.business
                }
              }
   //           console.log("BUSINESS NOT FOUND")
              return null; // Return null if no match is found

    },
    createBusiness(name,industry,structure,color,address,email,taxGroup)
        {
            taxGroup = taxGroup || null
            // console.log("NAME " + name)
            // console.log("INDUSTRY: " + industry)
            // console.log("STRUCTURE: " + structure)
            // console.log("COLOR: " + color)
            // console.log("ADDRESS: " + JSON.stringify(address))
            // console.log("EMAIL: " + email)
            
         var response = http.post( output.config.url + "/businesses"
                ,{
                    headers: {
                    "Content-Type":"application/json",
                    "Authorization": "Bearer "+ output.config.access_token,
                   "qcs-dataset-id":output.config.datasets[0].id
                    },
                    body: JSON.stringify(
                         {
                         	"clientId": output.requestClientId.getClientId(),
                         	"name": name,
                         	"industry": industry,
                         	"structure": structure,
                         	"color": color,
                         	"address": {
                         		"line1":   address.line1,
                         		"line2":   address.line2,
                         		"city":    address.city,
                         		"state":   address.state,
                         		"zipCode": address.zipCode
                         	},
                         	"email": email,
                            "taxGroup": taxGroup
                         }
                    )
                }
                )
                var data = json(response.body)
                this.business = data
                this.businesses.push(this.business)
//                console.log("CREATED NEW BUSINESS: "  + JSON.stringify(data))
        },
    closeBusiness(id)
            {
             var response = http.put(output.config.url + "/businesses/" +id
                    ,{
                        headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                       "qcs-dataset-id":output.config.datasets[0].id
                        },
                        body: JSON.stringify(
                            {
                            	"id": id,
                            	"isClosed": true
                            }
                        )
                    }
                    )
                    var data = json(response.body)
//                    console.log("Closed Business: "  + JSON.stringify(data))
            },
    deleteBusinesses(businessIds) // businessId is optional parameter
        {
            if(this.businesses.length==0)
                {return}
            if (businessIds === undefined)
            {
            // output.requestBusiness.getAllBusinesses()

            while (this.businesses.length > 0 ) {

               var response = http.delete(output.config.url + "/businesses/" + this.businesses[0].id
                ,{
                    headers: {
                            "Content-Type":"application/json",
                            "Authorization": "Bearer "+ output.config.access_token,
                           "qcs-dataset-id":output.config.datasets[0].id}
                })
               
//               console.log("DELETED BUSINESS: " + this.businesses[0].id);
               var data = json(response.body)
//               console.log(JSON.stringify(data))
               this.businesses.shift()
              }
              this.getAllBusinesses()
            }
            else
            {
                for(var i = 0; i < businessIds.length; i++)
                    {
                        var response = http.delete(output.config.url + "/businesses/" + businessIds[i]
                                ,{
                                    headers: {
                                            "Content-Type":"application/json",
                                            "Authorization": "Bearer "+ output.config.access_token,
                                            "qcs-dataset-id":output.config.datasets[0].id
                                            }
                                })
                    this.businesses = this.businesses.filter(item => item.id !== businessIds[i]);
                    var data = json(response.body)
//                    console.log("DELETED BUSINESS: " + JSON.stringify(data))
                    }
        }
        }

}