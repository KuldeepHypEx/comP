output.requestAccount ={
    accounts:[],
    account: {},
    accountIds:[],
    getAllAccounts()
            {
               var response = http.get(output.config.url + "/accounts"
                ,{
                   headers: {
                             "Content-Type":"application/json",
                             "Authorization": "Bearer "+ output.config.access_token,
                             "qcs-dataset-id":output.config.datasets[0].id}
                             })

                var data = json(response.body)

               this.accounts = data.resources
//               console.log("RETRIEVING ACCOUNTS: " + JSON.stringify(this.accounts))
               return this.accounts
           },
    getAccountsByName(name)
    {
     this.accountIds = []
     this.getAllAccounts()
     var accounts = this.accounts.filter(item => item.name == name);
     if(accounts.length==0)
     { throw new Error("Account not found")}
//        console.log("FOUND Account: " + JSON.stringify(accounts[0]))
     this.accountIds.push(accounts[0].id)
     return this.accountIds

    },
    getAccountsByBusinessID(businessId)
    {
            var accountIds=[]
            this.getAllAccounts()
         
            for (var i = 0; i < this.accounts.length; i++) {
              //  console.log(this.accounts[i].name )
                if (this.accounts[i].businessId == businessId) {
                  accountIds.push(this.accounts[i].id)
  
//                  console.log("FOUND ACCOUNT" + JSON.stringify(this.accounts[i]))
                  
                }
            }
            if(accountIds.length===0)
            {
//              console.log("ACCOUNTS NOT FOUND")
              return null; // Return null if no match is found
            }
            return accountIds
          
    },
    // accountType: BANK
    // subType: CHECKING
    // usageType: "BUSINESS" or "PERSONAL"
    //businessId: business id can be retrieved from apiRequestBusiness.js
    // date: yyyy-mm-dd
    createAccount(accountType,name,subType,usageType,businessId,balance,date)
    {
     date=date || output.utilities.getCurrentDate()
     var response = http.put(output.config.url + "/accounts"
                        ,{
                            headers: {
                            "Content-Type":"application/json",
                            "Authorization": "Bearer "+ output.config.access_token,
                           "qcs-dataset-id":output.config.datasets[0].id
                            },
                            body: JSON.stringify(
                              {
                              	"resources": [{
                              		"type": accountType,
                              		"clientId": output.requestClientId.getClientId(),
                              		"name": name,
                              		"subType": subType,
                              		"usageType": usageType,
                              		"businessId": businessId,
                              		"balanceAsOf": balance,
                              		"balanceAsOfOn": date
                              	}]
                              }
                            )
                        }
                        )

                        this.account = json(response.body)
                        this.account = this.account.items[0].resource.resource
                        this.accounts.push(this.account)
                        this.accountIds.push(this.account.id)
//                        console.log("CREATE ACCOUNT: "  + JSON.stringify(this.account))
//                        console.log("ACCOUNT IDS: " + this.accountIds)
                        
    },
    updateAccount(id,clientId,accountType,name,subType,usageType)
        {
         var response = http.put(output.config.url + "/accounts/" + id
            ,{
                headers: {
                "Content-Type":"application/json",
                "Authorization": "Bearer "+ output.config.access_token,
               "qcs-dataset-id":output.config.datasets[0].id
                },
                body: JSON.stringify(
                  {
                    "type": accountType,
                    "id": id,
                    "clientId": clientId,
                    "name": name,
                    "subType": SubType,
                    "usageType": usageType
                  }
                )
            }
            )
            this.account = json(response.body)
//            console.log("UPDATE ACCOUNT: "  + JSON.stringify(this.account))

        },
    closeAccount(id)
        {
         var response = http.put(output.config.url +"/accounts/" + id + "/close"
            ,{
                headers: {
                "Content-Type":"application/json",
                "Authorization": "Bearer "+ output.config.access_token,
               "qcs-dataset-id":output.config.datasets[0].id
                },
                 body: JSON.stringify(
                   {
                   }
                 )
            })
            this.account = json(response.body)
//            console.log("CLOSE ACCOUNT: "  + JSON.stringify(this.account))
        },
     deleteAccounts(accountIds) // accountIds is optional parameter
            {
             if (accountIds === undefined)
              {
              this.getAllAccounts()
              this.accounts= this.accounts.filter(item=>item.businessId === output.requestBusiness.business.id)
              while(this.accounts.length > 0) {
                 var response = http.delete(output.config.url + "/accounts/" + this.accounts[0].id
                  ,{
                      headers: {
                              "Content-Type":"application/json",
                              "Authorization": "Bearer "+ output.config.access_token,
                             "qcs-dataset-id":output.config.datasets[0].id}
                  })
//                    console.log("DELETED ACCOUNT: " + this.accounts[0].id);
                    var data = json(response.body)
//                    console.log(JSON.stringify(data))
                  this.accounts.shift()
                  }
                  // this.getAllAccounts()
                  }
             else
              {
                   
                for(var i = 0; i < accountIds.length; i++){
                    var response = http.delete(output.config.url + "/accounts/" + accountIds[i]
                           ,{
                              headers: {
                                      "Content-Type":"application/json",
                                      "Authorization": "Bearer "+ output.config.access_token,
                                     "qcs-dataset-id":output.config.datasets[0].id
                                      }
                           })
                           this.accounts = this.accounts.filter(item => item.id !== accountIds[i])
                           var data = json(response.body)
//                          console.log("DELETED ACCOUNT: " + JSON.stringify(data))
                    }
                }
            }
 }