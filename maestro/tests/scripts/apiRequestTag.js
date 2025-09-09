output.requestTag ={
    tag: "",
    tags: "",
    getAllTags()
    {
         var response = http.get(output.config.url + "/tags"
                ,{
                   headers: {
                       "Content-Type":"application/json",
                       "Authorization": "Bearer " + output.config.access_token,
                       "qcs-dataset-id":output.config.datasets[0].id},
                })

                var data = json(response.body)
                this.tags = data.resources
            //   console.log("RETRIEVING TAGS: " + JSON.stringify(this.tags))
                return this.tags
    },
    createTag(name)
    {
     var response = http.post(output.config.url + "/tags"
            ,{
                headers: {
                "Content-Type":"application/json",
                "Authorization": "Bearer "+ output.config.access_token,
               "qcs-dataset-id":output.config.datasets[0].id
                },
                body: JSON.stringify(
                     {
                            "clientId": output.requestClientId.getClientId(),
                            "name": name
                     })
            })
            this.tag =  json(response.body)
//            console.log("CREATED NEW TAG: "  + JSON.stringify(this.tag))
    },
    //id: Tag id
    //name: Tag name
    updateTag(id,name)
    {
     var response = http.put(output.config.url + "/tags/" +id
            ,{
                headers: {
                "Content-Type":"application/json",
                "Authorization": "Bearer "+ output.config.access_token,
               "qcs-dataset-id":output.config.datasets[0].id
                },
                body: JSON.stringify(
                    {
                        "name": name
                    }
                )
            }
            )
            this.tag = json(response.body)
//            console.log("UPDATED TAG: "  + JSON.stringify(this.tag))
    },
    deleteTag(id)
    {
//    console.log("DELETE TAG ID: " + id)
     var response = http.put(output.config.url + "/tags/" +id
            ,{
                headers: {
                "Content-Type":"application/json",
                "Authorization": "Bearer "+ output.config.access_token,
                "qcs-dataset-id":output.config.datasets[0].id
                }
            }
            )
            this.tag = json(response.body)
//            console.log("DELETE TAG "  + JSON.stringify(this.tag))
    },
    findTagByName(name)
    {
     if (this.tags.length == 0)
     {
     // console.log(name)
     output.requestTag.getAllTags()
     }
     for (var i = 0; i < this.tags.length; i++) {
       //  console.log(this.categories[i].name )
         if (this.tags[i].name == name) {
           this.tag = this.tags[i]

//           console.log("FOUND TAG" + JSON.stringify(this.tag))
           return this.tag
         }
       }
//       console.log("TAG NOT FOUND")
       return null; // Return null if no match is found
    }


}