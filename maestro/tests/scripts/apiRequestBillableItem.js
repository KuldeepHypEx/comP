output.requestBillableItem = {
globalItems:{},
globalItems:[],
category: {},
getAllGlobalItems()
    {

       var response = http.get(output.config.url + "/businesses/items"
        ,{
           headers: {
                     "Content-Type":"application/json",
                     "Authorization": "Bearer "+ output.config.access_token,
                     "qcs-dataset-id":output.config.datasets[0].id}
                     })

        var data = json(response.body)

       this.globalItems = data.resources
//       console.log("RETRIEVING BILLABLE ITEMS: " + JSON.stringify(this.globalItems))
       return this.globalItems
   },
 //isTaxable: Boolean (true, false)
 //category: dictionary {"id": "446709081142586880",type:"CATEGORY"}: 446709081142586880 - Business Income
 //description: (Optional parameter)
 //itemType: (Optional parameter, default value: "NORMAL")
 getGlobalItemsByName(name)
 {
  this.getAllGlobalItems()
  this.globalItems = this.globalItems.filter(item => item.name == name);
  if(this.globalItems.length==0)
  {return "Global Item not found"}
//  console.log("FOUND GLOBAL ITEM: " + JSON.stringify(this.globalItems[0]))
  return this.globalItems[0]
 },
createGlobalItem(name,rate,isTaxable,category,description,itemType)
   {
    description = description || ""
    itemType = itemType || "NORMAL"

    var response = http.post(output.config.url + "/businesses/items"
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
                        "description": description,
                        "rate": rate,
                        "isTaxable": isTaxable,
                        "coa": {
                            "id": category["id"],
                            "type": category["type"]
                        },
                        "type": itemType
                    })
           })
          var data = json(response.body)
          this.globalItem = data.resource
          console.log("CREATED NEW GLOBAL ITEM: "  + JSON.stringify(this.globalItem))
          this.globalItems.push(this.globalItem)
   },
  //customerId: Client Id
  //globalItem: Global item
  //projectId: Optional
  addBillableItemToClientProject(customerId,globalItem,projectId){
     projectId=projectId || ""
//     console.log("ADD GLOBAL ITEM : "  + JSON.stringify(globalItem))
     var response = http.post( output.config.url + "/businesses/billable-items"
                    ,{
                        headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                       "qcs-dataset-id":output.config.datasets[0].id
                        },
                        body: JSON.stringify(
                             {
                             	"clientId": output.requestClientId.getClientId(),
                             	"customerId": customerId,
                                "itemId":"",
                                "name":"",
                                "projectId":projectId,
                                "status":"UNBILLED",
                                "units": 1
                             }
                        )
                    }
                    )
                    var data = json(response.body)

//                  console.log("CREATED EMPTY BILLABLE ITEM: "  + JSON.stringify(data))

       var response = http.put( output.config.url + "/businesses/billable-items/" + data.id
                      ,{
                          headers: {
                          "Content-Type":"application/json",
                          "Authorization": "Bearer "+ output.config.access_token,
                         "qcs-dataset-id":output.config.datasets[0].id
                          },
                          body: JSON.stringify(
                               {
                                   "itemId": globalItem.id,
                                   "name": globalItem.name,
                                   "units": 1,
                                   "id": data.id,
                                   "description": "",
                                   "rate": globalItem.rate
                               }
                          )
                      }
                      )
//        console.log("ADDED BILLABLE ITEM TO THE CLIENT: "  + JSON.stringify(data))

    },
//itemsIds:  list<str> ["344945","439393"] (OPTIONAL PARAM)
deleteGlobalItems(itemsIds)
    {
        if(this.globalItems.length==0)
        {
//        console.log("BILLABLE ITEMS NOT FOUND")
         return}


            if (itemsIds === undefined)
            {
              this.delete()
              }
              else
              {
                for(var i = 0; i < itemsIds.length; i++)
                {
                var response = http.delete(output.config.url + "/businesses/items/" + itemsIds[i]
                       ,{
                          headers: {
                                  "Content-Type":"application/json",
                                  "Authorization": "Bearer "+ output.config.access_token,
                                 "qcs-dataset-id":output.config.datasets[0].id
                                  }
                       })

                    this.globalItems = this.globalItems.filter(item => item.id !== itemsIds[i]);
                    var data = json(response.body)
//                    console.log("DELETED BILLABLE ITEM: " + JSON.stringify(data))
                 }
            }
    },
delete()
    {
            while (this.globalItems.length > 0) {
               var response = http.delete(output.config.url + "/businesses/items/" + this.globalItems[0].id
                ,{
                    headers: {
                    "Content-Type":"application/json",
                    "Authorization": "Bearer "+ output.config.access_token,
                    "qcs-dataset-id":output.config.datasets[0].id}
                })

//               console.log("DELETED BILLABLE ITEM: " + this.globalItems[0].id);
                var data = json(response.body)
//                console.log(JSON.stringify(data))
                this.globalItems.shift()
                }

    }
}