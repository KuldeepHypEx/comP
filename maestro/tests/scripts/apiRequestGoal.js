output.requestGoal={
goal: {},
goals: [],
goalIds: [],
contribution: {},
contributions: [],
getAllGoals()
    {
       var response = http.get(output.config.url + "/goals"
        ,{
           headers: {
                     "Content-Type":"application/json",
                     "Authorization": "Bearer "+ output.config.access_token,
                     "qcs-dataset-id":output.config.datasets[0].id}
                     })

        var data = json(response.body)

       this.goals = data.resources
       console.log("RETRIEVING GOALS: " + JSON.stringify(this.goals))
       return this.goals
   },
initializeContributions(accountId,amount)
{
  this.contribution.accountId = accountId
  this.contribution.amount = amount
  this.contributions.push(this.contribution)
},
//saveType: SAVE_FOR_CAR, SAVE_FOR_EMERGENCY_FUND, SAVE_FOR_VACATION, SAVE_FOR_HOME, SAVE_FOR_WEDDING, SAVE_FOR_OTHER
createGoal(contributionAmount,name,savedAmount,targetAmount,saveType)
   {

        var response = http.post(output.config.url + "/goals"
               ,{
                   headers: {
                   "Content-Type":"application/json",
                   "Authorization": "Bearer "+ output.config.access_token,
                   "qcs-dataset-id":output.config.datasets[0].id
                   },
                   body: JSON.stringify(
                        {
                               "clientId": output.requestClientId.getClientId(),
                               "contributionAmount": contributionAmount,
                               "initialContributions": this.contributions,
                               "isTakenFromF2S": true,
                               "name": name,
                               "savedSoFar": savedAmount,
                               "startOn": output.utilities.getCurrentDate(),
                               "targetAmount": targetAmount,
                               "type": saveType
                           }

                   )
               }
           )
          var data=  json(response.body)
          this.goal = data.resource
          this.goals.push(this.goal)
          console.log("CREATED NEW GOAL: "  + JSON.stringify(this.goal))
   },
getGoalByName(name)
    {
      this.getAllGoals()

      var match = this.goals.find(item => item["name"] === name);
        if (match) {
          this.goal = match; // Store as object
          this.goalIds.push(this.goal.id)
          console.log("FOUND GOAL: " + JSON.stringify(this.goalIds))
          return JSON.stringify(this.goal); // Return as string if needed

        } else {
          console.log("No match found.");
          return null;
        }
    },
deleteGoals() // clientId is optional parameter
    {

            console.log("DELETE " + JSON.stringify(this.goalIds))

            if (this.goalIds === undefined || this.goalIds.length === 0)
            {

            while(this.goals.length > 0 ) {
               var response = http.delete(output.config.url + "/goals/" + this.goals[0].id
                ,{
                    headers: {
                            "Content-Type":"application/json",
                            "Authorization": "Bearer "+ output.config.access_token,
                           "qcs-dataset-id":output.config.datasets[0].id}
                })
               console.log("DELETED GOAL: " + this.goals[0].id);
                var data = json(response.body)
                console.log(JSON.stringify(data))
                this.goals.shift()
                }
              }
              else
              {
                for(var i = 0; i < this.goalIds.length; i++)
                {
                    var response = http.delete(output.config.url + "/goals/" + this.goalIds[i]
                        ,{
                            headers: {
                                    "Content-Type":"application/json",
                                    "Authorization": "Bearer "+ output.config.access_token,
                                    "qcs-dataset-id":output.config.datasets[0].id
                                    }
                        })

                    var data = json(response.body)
                    console.log("DELETED GOALS: " + JSON.stringify(data))
                }
            }
    }
}