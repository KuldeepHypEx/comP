output.requestProject ={
    project: {},
    projects: [],
    getAllProjects()
    {
    var response = http.get(output.config.url + "/businesses/projects"
            ,{
               headers: {
                   "Content-Type":"application/json",
                   "Authorization": "Bearer " + output.config.access_token,
                   "qcs-dataset-id":output.config.datasets[0].id},
            })

            var data = json(response.body)
            output.requestProject.projects = data.resources
//            console.log("RETRIEVING PROJECTS: " + JSON.stringify(output.requestProject.projects))
            return this.projects
    },
    //notes and dueDate are optional parameters
    //dueDate format : yyyy-mm-dd
    //customerId: id of a client where project was created
    createProject(customerId,name,notes,dueDate)
    {
                 notes = notes || ""
                 dueDate = dueDate || "1970-01-01"

                 var response = http.post(output.config.url + "/businesses/projects"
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
                                        "description": notes,
                                        "status": "IN_PROGRESS",
                                        "customerId": customerId,
                                        "dueOn": dueDate
                                    })

                        })
                   this.project =  json(response.body)
                   this.projects.push(this.project)
//                   console.log("CREATED NEW PROJECT: "  + JSON.stringify(this.project))
                   return this.project
    },
    //status: IN_PROGRESS, COMPLETED
    //status, notes, dueDate are optional parameters
    updateProject(projectId, customerId,name,status,notes,dueDate)
    {
//             console.log("PROJECT ID: " + projectId)
//             console.log("CLIENT ID: " + customerId)
             notes = notes || ""
             status = status || "IN_PROGRESS"
             dueDate = dueDate || "1970-01-01"
             var response = http.put(output.config.url + "/businesses/projects/" +projectId
                    ,{
                        headers: {
                        "Content-Type":"application/json",
                        "Authorization": "Bearer "+ output.config.access_token,
                        "qcs-dataset-id":output.config.datasets[0].id
                        },
                        body: JSON.stringify(
                            {
                                "id": projectId,
                                "name": name,
                                "description": notes,
                                "status": status,
                                "customerId": customerId,
                                "dueOn": dueDate,
                                "isDeleted": false
                            })
                    })
                    this.project = json(response.body)
//                    console.log("UPDATED PROJECT: "  + JSON.stringify(this.project))
    },
    deleteProject(projectIds) // clientId is optional parameter
    {
            if(this.projects.length===0)
            {return}

            if (projectIds === undefined)
            {

            while(this.projects.length > 0 ) {
               var response = http.delete(output.config.url + "/businesses/projects/" + this.projects[0].id
                ,{
                    headers: {
                            "Content-Type":"application/json",
                            "Authorization": "Bearer "+ output.config.access_token,
                           "qcs-dataset-id":output.config.datasets[0].id}
                })
//                console.log("DELETED PROJECT: " + this.projects[0].id);
                var data = json(response.body)
//                console.log(JSON.stringify(data))
                this.projects.shift()
                }
              }
              else
              {
                for(var i = 0; i < projectIds.length; i++)
                {
                    var response = http.delete(output.config.url + "/businesses/projects/" + projectIds[i]
                        ,{
                            headers: {
                                    "Content-Type":"application/json",
                                    "Authorization": "Bearer "+ output.config.access_token,
                                    "qcs-dataset-id":output.config.datasets[0].id
                                    }
                        })
                    this.projects= this.projects.filter(item => item.id !== projectIds[i]);
                    var data = json(response.body)
//                    console.log("DELETED PROJECT: " + JSON.stringify(data))
                }
            }
    }

}